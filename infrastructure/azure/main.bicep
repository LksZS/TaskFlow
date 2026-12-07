// TaskFlow — infraestrutura Azure (Brazil South) como código.
//   az deployment group create -g rg-taskflow-prod -f infrastructure/azure/main.bicep
// Residência de dados no Brasil: todos os recursos no mesmo `location`.

@description('Ambiente de deploy')
@allowed(['dev', 'staging', 'prod'])
param environment string = 'dev'

@description('Região primária — Brazil South mantém dados pessoais no Brasil')
param location string = 'brazilsouth'

@description('Nome base dos recursos')
param namePrefix string = 'taskflow'

@description('SKU do PostgreSQL Flexible Server')
@allowed(['B_Standard_B1ms', 'B_Standard_B2s', 'GP_Standard_D2s_v3'])
param postgresSku string = 'B_Standard_B2s'

var suffix = '${namePrefix}-${environment}'
var tags = {
  project: 'TaskFlow'
  environment: environment
  compliance: 'LGPD'
  dataResidency: 'BR'
  owner: 'platform-engineering'
}

// ───────────────────────────── Observabilidade ─────────────────────────────

resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-${suffix}'
  location: location
  tags: tags
  properties: { sku: { name: 'PerGB2018' }, retentionInDays: 30 }
}

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: 'appi-${suffix}'
  location: location
  kind: 'web'
  tags: tags
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logAnalytics.id
    publicNetworkAccessForIngestion: 'Enabled'
    publicNetworkAccessForQuery: 'Enabled'
  }
}

// ───────────────────────────── Dados ─────────────────────────────

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2023-12-01-preview' = {
  name: 'psql-${suffix}'
  location: location
  tags: tags
  sku: { name: postgresSku, tier: startsWith(postgresSku, 'B_') ? 'Burstable' : 'GeneralPurpose' }
  properties: {
    version: '16'
    storage: { storageSizeGB: 128, autoGrow: 'Enabled' }
    backup: { backupRetentionDays: 35, geoRedundantBackup: 'Disabled' }
    highAvailability: { mode: environment == 'prod' ? 'ZoneRedundant' : 'Disabled' }
    authConfig: { activeDirectoryAuth: 'Enabled', passwordAuth: 'Disabled' }
    network: { publicNetworkAccess: 'Disabled' }
  }
}

resource postgresDb 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2023-12-01-preview' = {
  parent: postgres
  name: 'taskflow'
  properties: { charset: 'UTF8', collation: 'pt_BR.UTF-8' }
}

resource redis 'Microsoft.Cache/redis@2024-03-01' = {
  name: 'redis-${suffix}'
  location: location
  tags: tags
  properties: {
    sku: { name: environment == 'prod' ? 'Standard' : 'Basic', family: 'C', capacity: environment == 'prod' ? 2 : 0 }
    enableNonSslPort: false
    minimumTlsVersion: '1.2'
  }
}

// ───────────────────────────── Segredos ─────────────────────────────
// Senhas, cadeia de conexão do Storage e pepper de Argon2id vivem aqui.
// O app usa Managed Identity — nenhuma credencial em variável de ambiente.

resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: 'kv-${suffix}'
  location: location
  tags: tags
  properties: {
    sku: { family: 'A', name: 'standard' }
    tenantId: subscription().tenantId
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    enablePurgeProtection: true
    networkAcls: { defaultAction: 'Deny', bypass: 'AzureServices' }
  }
}

// ───────────────────────────── Armazenamento ─────────────────────────────

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: replace('st${suffix}', '-', '')
  location: location
  tags: tags
  sku: { name: 'Standard_GRS' }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false   // anexos são sempre privados
    allowSharedKeyAccess: false    // somente Managed Identity / SAS
    supportsHttpsTrafficOnly: true
    encryption: { requireInfrastructureEncryption: true, keySource: 'Microsoft.Storage' }
    networkAcls: { defaultAction: 'Deny', bypass: 'AzureServices' }
  }
}

resource attachments 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  name: '${storage.name}/default/taskflow-private'
  properties: { publicAccess: 'None' }
}

resource exports 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  name: '${storage.name}/default/taskflow-exports'
  properties: { publicAccess: 'None' }
}

// ───────────────────────────── Mensageria ─────────────────────────────

resource serviceBus 'Microsoft.ServiceBus/namespaces@2022-10-01-preview' = {
  name: 'sb-${suffix}'
  location: location
  tags: tags
  sku: { name: 'Standard', tier: 'Standard' }
}

resource queueNotifications 'Microsoft.ServiceBus/namespaces/queues@2022-10-01-preview' = {
  parent: serviceBus
  name: 'notifications'
  properties: {
    maxDeliveryCount: 5
    deadLetteringOnMessageExpiration: true
    duplicateDetectionHistoryTimeWindow: 'PT10M'
    requiresDuplicateDetection: true
  }
}

// ───────────────────────────── Compute ─────────────────────────────

resource containerEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-${suffix}'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: { destination: 'log-analytics', logAnalyticsConfiguration: { customerId: logAnalytics.properties.customerId, sharedKey: logAnalytics.listKeys().primarySharedKey } }
    vnetConfiguration: { internal: true }
  }
}

resource apiApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'ca-${suffix}-api'
  location: location
  tags: tags
  identity: { type: 'SystemAssigned' }
  properties: {
    managedEnvironmentId: containerEnv.id
    configuration: {
      ingress: { external: true, targetPort: 4000, transport: 'http', allowInsecure: false, corsPolicy: { allowedOrigins: ['https://app.taskflow.com.br'] } }
      secrets: [
        { name: 'database-url', keyVaultUrl: '${keyVault.properties.vaultUri}secrets/database-url', identity: 'system' }
        { name: 'redis-url', keyVaultUrl: '${keyVault.properties.vaultUri}secrets/redis-url', identity: 'system' }
        { name: 'jwt-access-secret', keyVaultUrl: '${keyVault.properties.vaultUri}secrets/jwt-access-secret', identity: 'system' }
        { name: 'jwt-refresh-secret', keyVaultUrl: '${keyVault.properties.vaultUri}secrets/jwt-refresh-secret', identity: 'system' }
      ]
    }
    template: {
      containers: [{
        name: 'api'
        image: '${namePrefix}.azurecr.io/api:latest'
        resources: { cpu: json('1.0'), memory: '2Gi' }
        env: [
          { name: 'DATABASE_URL', secretRef: 'database-url' }
          { name: 'REDIS_URL', secretRef: 'redis-url' }
          { name: 'JWT_ACCESS_SECRET', secretRef: 'jwt-access-secret' }
          { name: 'JWT_REFRESH_SECRET', secretRef: 'jwt-refresh-secret' }
          { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsights.properties.ConnectionString }
          { name: 'NODE_ENV', value: 'production' }
        ]
        probes: [{
          type: 'liveness'
          httpGet: { path: '/api/v1/health', port: 4000 }
          initialDelaySeconds: 20
          periodSeconds: 30
        }]
      }]
      scale: { minReplicas: environment == 'prod' ? 2 : 0, maxReplicas: 10, rules: [{ name: 'http', http: { metadata: { concurrentRequests: '100' } } }] }
    }
  }
}

// Worker: sem ingress, escala por tamanho da fila
resource workerApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'ca-${suffix}-worker'
  location: location
  tags: tags
  identity: { type: 'SystemAssigned' }
  properties: {
    managedEnvironmentId: containerEnv.id
    configuration: {
      secrets: [
        { name: 'database-url', keyVaultUrl: '${keyVault.properties.vaultUri}secrets/database-url', identity: 'system' }
        { name: 'sb-connection', keyVaultUrl: '${keyVault.properties.vaultUri}secrets/servicebus-connection', identity: 'system' }
      ]
    }
    template: {
      containers: [{
        name: 'worker'
        image: '${namePrefix}.azurecr.io/worker:latest'
        resources: { cpu: json('0.5'), memory: '1Gi' }
        env: [
          { name: 'DATABASE_URL', secretRef: 'database-url' }
          { name: 'RABBITMQ_URL', secretRef: 'sb-connection' }
          { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsights.properties.ConnectionString }
        ]
      }]
      scale: { minReplicas: 1, maxReplicas: 5, rules: [{ name: 'queue', azureQueue: { queueName: 'notifications', queueLength: 50, auth: [{ secretRef: 'sb-connection', triggerParameter: 'connection' }] } }] }
    }
  }
}

// ───────────────────────────── Monitoramento LGPD ─────────────────────────────

resource sentinel 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-security-${suffix}'
  location: location
  tags: tags
  properties: { sku: { name: 'PerGB2018' }, retentionInDays: 90 }
}

resource alertAnomalousLogin 'Microsoft.Insights/scheduledQueryRules@2023-03-15-preview' = {
  name: 'alert-brute-force-${suffix}'
  location: location
  tags: tags
  properties: {
    description: 'Detecta mais de 10 falhas de login por IP em 5 minutos (possível ataque automatizado)'
    severity: 2
    enabled: true
    evaluationFrequency: 'PT5M'
    windowSize: 'PT5M'
    scopes: [sentinel.id]
    criteria: {
      allOf: [{
        query: 'AppTraces | where Message contains "auth.login.failed" | summarize failures = count() by tostring(Properties.ipAddress) | where failures > 10'
        timeAggregation: 'Count'
        operator: 'GreaterThan'
        threshold: 0
      }]
    }
  }
}

output apiUrl string = 'https://${apiApp.properties.configuration.ingress.fqdn}'
output keyVaultUri string = keyVault.properties.vaultUri
output storageAccount string = storage.name

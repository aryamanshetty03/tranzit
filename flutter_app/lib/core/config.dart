class AppConfig {
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'http://localhost:4000/api')
  static const socketUrl = String.fromEnvironment('SOCKET_URL', defaultValue: 'http://localhost:4000')
}

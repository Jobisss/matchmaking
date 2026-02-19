@startuml
left to right direction

actor Usuario
actor Host as "Host (Usuário)"

rectangle "Sistema de Matchmaking" {
  Usuario --> (Visualizar saguão de salas)
  Usuario --> (Filtrar salas por categoria)
  Usuario --> (Entrar em sala)
  Usuario --> (Inserir senha)
  Usuario --> (Definir horários livres)
  Usuario --> (Sair da sala)
  Usuario --> (Remover horários livres)
  Usuario --> (Avaliar sala e evento)

  Host --> (Verificar horários disponíveis)
  Host --> (Agendar evento)
  Host --> (Notificar participantes)
  
  (Entrar em sala) .> (Inserir senha) : <<include>>
  (Agendar evento) .> (Verificar horários disponíveis) : <<include>>
  (Agendar evento) .> (Notificar participantes) : <<include>>
}
@enduml
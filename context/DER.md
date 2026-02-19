@startuml
entity "Usuário" as Usuario {
  *id : int <<PK>>
  --
  nome : varchar
  email : varchar
}

entity "Agenda" as Agenda {
  *id : int <<PK>>
  --
  horario : varchar
  usuario_id : int <<FK>>
}

entity "Sala" as Sala {
  *id : int <<PK>>
  --
  titulo : varchar
  tipo_atividade : varchar
  categoria : varchar
  min_pessoas : int
  max_pessoas : int
  publica : boolean
  senha : varchar
  host_id : int <<FK>>
}

entity "Participação" as Participacao {
  *id : int <<PK>>
  --
  usuario_id : int <<FK>>
  sala_id : int <<FK>>
}

' Relacionamentos

Usuario ||--o{ Agenda : possui
Usuario ||--o{ Participacao : participa
Sala ||--o{ Participacao : contém

Usuario ||--|| Sala : "é host de"
@enduml
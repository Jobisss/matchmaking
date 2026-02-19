@startuml

object usuario1 {
  id = 1
  nome = "Marcelo"
  email = "marcelo@email.com"
}

object usuario2 {
  id = 2
  nome = "Joao"
  email = "joao@email.com"
}

object agendaMarcelo {
  horariosLivres = ["Seg 18:00-20:00", "Qua 19:00-21:00"]
}

object agendaJoao {
  horariosLivres = ["Seg 18:00-20:00", "Ter 19:00-21:00"]
}

object salaFutebol {
  id = 101
  titulo = "Pelada de Segunda"
  tipoAtividade = "Futebol"
  minPessoas = 4
  maxPessoas = 10
  publica = true
  senha = null
}

object salaRPGPrivada {
  id = 102
  titulo = "RPG de Terça"
  tipoAtividade = "RPG"
  minPessoas = 3
  maxPessoas = 6
  publica = false
  senha = "dracon"
}

object sagao {
  salas = [salaFutebol, salaRPGPrivada]
}

usuario1 -- agendaMarcelo
usuario2 -- agendaJoao

usuario1 -- salaFutebol
usuario2 -- salaFutebol
usuario2 -- salaRPGPrivada

salaFutebol -- sagao
salaRPGPrivada -- sagao

@enduml



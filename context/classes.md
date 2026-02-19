@startuml
class Usuario {
  - id: int
  - nome: string
  - email: string
  - senha: string
  - horariosLivres: List<Horario>
  + entrarSala(sala: Sala)
  + sairSala(sala: Sala)
  + definirHorarios(horarios: List<Horario>)
  + removerHorario(horario: Horario)
}

class Horario {
  - diaSemana: string
  - horaInicio: string
  - horaFim: string
}

class Sala {
  - id: int
  - titulo: string
  - tipoAtividade: string
  - categoria: string
  - minPessoas: int
  - maxPessoas: int
  - publica: boolean
  - senha: string
  - participantes: List<Usuario>
  - host: Usuario
  + adicionarUsuario(usuario: Usuario)
  + removerUsuario(usuario: Usuario)
  + verificarDisponibilidade(): Horario
}

class Evento {
  - id: int
  - sala: Sala
  - data: Date
  - horario: Horario
  - participantes: List<Usuario>
  + agendarEvento()
}

class Sagao {
  - salas: List<Sala>
  + listarSalasPublicas()
  + filtrarPorCategoria(categoria: string)
}

Usuario "1" o-- "*" Horario
Usuario "1" o-- "*" Sala : participa >
Sala "1" o-- "*" Usuario : participantes >
Sala "1" --> "1" Usuario : host >
Sala "1" --> "*" Evento
Sagao "1" o-- "*" Sala
@enduml
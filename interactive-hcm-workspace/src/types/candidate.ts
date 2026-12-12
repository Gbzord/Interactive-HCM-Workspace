export type CandidateStatus = "approved" | "rejected" | "pending";

export interface Candidate {
  id: number;
  name: string;
  position: string;
  department: string;
  email: string;
  location: string;
  experience: string;
  score: number;
  stage: string;
  status: CandidateStatus;
  processId: string;
  updatedAt: string;
}

// Porque criamos uma interface para o candidato?
// Criamos uma interface para o candidato para definir a estrutura de dados que representa um candidato em nosso sistema. 
// Isso nos permite garantir que todos os objetos de candidato tenham as mesmas propriedades e tipos, 
// facilitando a manutenção do código e evitando erros de tipo durante o desenvolvimento. 
// Além disso, a interface serve como uma forma de documentação, tornando claro quais informações são esperadas para cada candidato.

//O que acontece se score receber uma string ao invés de um number?
// Se a propriedade score receber uma string em vez de um number, o TypeScript irá gerar um erro de tipo durante a compilação. 
// Isso ocorre porque a interface Candidate especifica que score deve ser do tipo number, e qualquer tentativa de atribuir um valor de tipo diferente (como uma string) violará essa definição. 
// Esse tipo de verificação ajuda a prevenir bugs e garante que os dados manipulados no sistema estejam no formato esperado.

//Porque status utiliza valores limitados (approved, rejected, pending) ao invés de um booleano?
// A propriedade status utiliza valores limitados (approved, rejected, pending) em vez de um booleano para representar de forma mais clara e precisa o estado do candidato. 
// Um booleano só poderia indicar duas condições (por exemplo, aprovado ou não aprovado), enquanto os três estados fornecem uma visão mais completa do processo de avaliação do candidato. 
// Isso permite que o sistema capture diferentes fases do processo de seleção e facilita a tomada de decisões com base no status atual do candidato.

//Qual a diferença entre interface e type no TypeScript?
// A principal diferença entre interface e type no TypeScript é que interfaces são usadas para definir a forma de objetos, enquanto types são usados para criar aliases para tipos de dados. Interfaces podem ser estendidas e implementadas, enquanto types podem ser combinados usando operadores como & (intersection) ou | (union).
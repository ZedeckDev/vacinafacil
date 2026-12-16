export const DOSES_VALIDAS = ["1ª dose", "2ª dose", "Reforço"] as const;
export type Dose = (typeof DOSES_VALIDAS)[number];

export class ErroValidacao extends Error {
  constructor(public readonly erros: string[]) {
    super(erros.join(" "));
    this.name = "ErroValidacao";
  }
}

/** Representa uma aplicação de vacina e concentra as regras de negócio. */
export class RegistroVacinacao {
  private constructor(
    public readonly pacienteNome: string,
    public readonly pacienteDocumento: string,
    public readonly vacinaNome: string,
    public readonly dose: Dose,
    public readonly dataAplicacao: string // formato AAAA-MM-DD
  ) {}

  /** Cria um registro a partir dos dados recebidos na requisição. Lança ErroValidacao. */
  static criar(dados: unknown): RegistroVacinacao {
    const corpo = (dados ?? {}) as Record<string, unknown>;
    const texto = (valor: unknown) =>
      typeof valor === "string" ? valor.normalize("NFC").trim().replace(/\s+/g, " ") : "";

    const nome = texto(corpo.pacienteNome);
    const documento = texto(corpo.pacienteDocumento);
    const vacina = texto(corpo.vacinaNome);
    const dose = texto(corpo.dose);
    const data = texto(corpo.dataAplicacao);

    const erros = [
      RegistroVacinacao.validarTexto(nome, "Nome do paciente", 120),
      RegistroVacinacao.validarDocumento(documento),
      RegistroVacinacao.validarTexto(vacina, "Nome da vacina", 80),
      RegistroVacinacao.validarDose(dose),
      RegistroVacinacao.validarData(data),
    ].filter((erro): erro is string => erro !== null);

    if (erros.length > 0) throw new ErroValidacao(erros);

    return new RegistroVacinacao(nome, documento.replace(/\D/g, ""), vacina, dose as Dose, data);
  }

  private static validarTexto(valor: string, campo: string, maximo: number): string | null {
    if (!valor) return `${campo} é obrigatório.`;
    if (valor.length > maximo) return `${campo} deve ter no máximo ${maximo} caracteres.`;
    return null;
  }

  private static validarDocumento(documento: string): string | null {
    if (!documento) return "Documento é obrigatório.";
    const digitos = documento.replace(/\D/g, "");
    if (!/^[\d.\-\s]+$/.test(documento) || (digitos.length !== 11 && digitos.length !== 15)) {
      return "Documento deve ser um CPF (11 dígitos) ou Cartão SUS (15 dígitos).";
    }
    return null;
  }

  private static validarDose(dose: string): string | null {
    if (!dose) return "Dose é obrigatória.";
    if (!(DOSES_VALIDAS as readonly string[]).includes(dose)) {
      return `Dose inválida. Use: ${DOSES_VALIDAS.join(", ")}.`;
    }
    return null;
  }

  private static validarData(data: string): string | null {
    if (!data) return "Data da aplicação é obrigatória.";
    // Confere o formato e se o dia existe no calendário (ex.: 30/02 não existe)
    const convertida = new Date(`${data}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
      Number.isNaN(convertida.getTime()) ||
      convertida.toISOString().slice(0, 10) !== data ||
      data < "1900-01-01"
    ) {
      return "Data da aplicação inválida.";
    }
    if (data > RegistroVacinacao.hoje()) return "A data da aplicação não pode ser futura.";
    return null;
  }

  /** Data de hoje no fuso do computador (toISOString usaria UTC e erraria à noite). */
  static hoje(): string {
    const agora = new Date();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    return `${agora.getFullYear()}-${mes}-${dia}`;
  }
}

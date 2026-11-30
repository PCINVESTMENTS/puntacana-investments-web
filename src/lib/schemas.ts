import * as z from "zod";

// Helper for file validation (accepts File, Blob, FileList, or StagedFileRef)
const fileSchema = z.any().optional();

/**
 * Computes exact real calendar age in whole years and validates that the person is
 * strictly >= minYears old (default 18) and <= 120 years old (not a future date).
 */
export function isAdultBirthDate(val: Date | undefined | null, minYears = 18): boolean {
    if (!(val instanceof Date) || Number.isNaN(val.getTime())) return false;
    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const dobMidnight = new Date(val.getFullYear(), val.getMonth(), val.getDate());
    if (dobMidnight > todayMidnight) return false;
    let age = todayMidnight.getFullYear() - dobMidnight.getFullYear();
    const mDiff = todayMidnight.getMonth() - dobMidnight.getMonth();
    if (mDiff < 0 || (mDiff === 0 && todayMidnight.getDate() < dobMidnight.getDate())) {
        age -= 1;
    }
    return age >= minYears && age <= 120;
}

const adultBirthDateRequiredSchema = z
    .date({
        required_error: "Ingrese su fecha de nacimiento real (debe ser mayor de 18 años).",
        invalid_type_error: "Ingrese una fecha de nacimiento válida (debe ser mayor de 18 años).",
    })
    .refine((d) => isAdultBirthDate(d, 18), {
        message: "Debe ser mayor de 18 años. Ingrese una fecha de nacimiento real válida.",
    });

const adultBirthDateOptionalSchema = z
    .date()
    .optional()
    .refine((d) => !d || isAdultBirthDate(d, 18), {
        message: "La fecha de nacimiento debe corresponder a una persona mayor de 18 años.",
    });

export const personaFisicaSchema = z.object({
    customerCode: z.string().optional(),
    date: z.date({ required_error: "Fecha del formulario requerida." }),
    idType: z.string().min(1, "Seleccione el tipo de identificación."),
    idDocument: z.string().min(1, "Ingrese su número de identificación."),
    firstName: z.string().min(1, "Ingrese sus nombres."),
    lastName: z.string().min(1, "Ingrese sus apellidos."),
    email: z.string().email("Ingrese un correo electrónico válido."),
    gender: z.enum(["femenino", "masculino"], { required_error: "Seleccione su sexo." }),
    birthDate: adultBirthDateRequiredSchema,
    birthPlace: z.string().min(1, "Ingrese su lugar de nacimiento."),
    nationality: z.string().min(1, "Ingrese su nacionalidad."),
    maritalStatus: z.string().min(1, "Seleccione su estado civil."),
    homePhone: z.string().optional(),
    mobilePhone1: z.string().min(1, "Ingrese su teléfono móvil principal."),
    mobilePhone2: z.string().optional(),
    address: z.string().min(1, "Ingrese su dirección residencial."),
    province: z.string().min(1, "Ingrese su provincia o ciudad."),
    state: z.string().optional(),
    residenceCountry: z.string().min(1, "Ingrese su país de residencia."),

    // Spouse
    hasSpouse: z.enum(["si", "no"], { required_error: "Indique si aplica cónyuge." }),
    spouseFirstName: z.string().optional(),
    spouseLastName: z.string().optional(),
    spouseIdType: z.string().optional(),
    spouseIdDocument: z.string().optional(),
    spouseBirthDate: adultBirthDateOptionalSchema,
    spouseBirthPlace: z.string().optional(),
    spouseNationality: z.string().optional(),
    spouseEmail: z.string().optional(),
    spouseHomePhone: z.string().optional(),
    spouseMobilePhone: z.string().optional(),

    // Occupation
    profession: z.string().min(1, "Seleccione su profesión."),
    professionOther: z.string().optional(),
    position: z.string().min(1, "Seleccione su cargo."),
    positionOther: z.string().optional(),
    company: z.string().optional(),
    monthlyIncome: z.string().optional(),
    hasOtherIncome: z.enum(["si", "no"]).optional(),
    otherIncomeSource: z.string().optional(),
    otherIncomeSourceOther: z.string().optional(),
    otherIncomeAmount: z.string().optional(),
    incomeUSD: z.string().optional(),

    // PEP
    isPEP: z.enum(["si", "no"], { required_error: "Indique si tiene vinculación PEP." }),
    fundsOrigin: z.string().min(1, "Indique el origen de los fondos."),
    pepPosition: z.string().optional(),
    pepInstitution: z.string().optional(),
    pepCountry: z.string().optional(),

    // References
    personalReferences: z.array(z.object({
        name: z.string(),
        relationship: z.string(),
        phone: z.string()
    })).optional(),
    commercialReferences: z.array(z.object({
        entity: z.string(),
        relationshipType: z.string(),
        phone: z.string()
    })).optional(),
    bankReferences: z.array(z.object({
        entity: z.string(),
        type: z.string(),
        phone: z.string()
    })).optional(),

    // Files
    idDocumentFile: fileSchema,
    proofOfFundsFile: fileSchema,
    creditBureauFile: fileSchema,
    proofOfAddressFile: fileSchema,
    workLetterFile: fileSchema,

    // Declarations
    declaration1: z.boolean().refine(val => val === true, "Debe aceptar la declaración de veracidad."),
    declarationLicitFunds: z.boolean().refine(val => val === true, "Debe aceptar la declaración de licitud de fondos (Ley 155-17)."),
    authorization: z.boolean().refine(val => val === true, "Debe aceptar la autorización de verificación."),
    declaration4: z.boolean().refine(val => val === true, "Debe aceptar el compromiso de actualización de datos."),

    signature: z.string().min(1, "Debe realizar su firma digital antes de enviar."),
});

export type PersonaFisicaData = z.infer<typeof personaFisicaSchema>;

export const personaJuridicaSchema = z.object({
    customerCode: z.string().optional(),
    date: z.date({ required_error: "Fecha del formulario requerida." }),
    companyName: z.string().min(1, "Ingrese la razón social de la empresa."),
    commercialName: z.string().optional(),
    incorporationDate: z
        .date({ required_error: "Ingrese la fecha de constitución." })
        .refine((d) => d <= new Date(), { message: "La fecha de constitución no puede ser futura." }),
    constitutionCountry: z.string().min(1, "Ingrese el país de constitución."),
    city: z.string().min(1, "Ingrese la ciudad."),
    rnc: z.string().min(1, "Ingrese el RNC / Tax ID."),

    // Socios / Accionistas
    socios: z.array(z.object({
        nombre: z.string(),
        identificacion: z.string(),
        nacionalidad: z.string(),
        porcentaje: z.string(),
        cargo: z.string().optional(),
    })).optional(),

    // Legal Rep
    legalRepFirstName: z.string().min(1, "Ingrese los nombres del representante legal."),
    legalRepLastName: z.string().min(1, "Ingrese los apellidos del representante legal."),
    legalRepId: z.string().min(1, "Ingrese la identificación del representante legal."),
    legalRepBirthDate: adultBirthDateRequiredSchema,
    legalRepAddress: z.string().min(1, "Ingrese la dirección del representante legal."),
    legalRepPhone: z.string().min(1, "Ingrese el teléfono del representante legal."),
    legalRepEmail: z.string().email("Ingrese un correo electrónico válido del representante legal."),
    legalRepProfession: z.string().min(1, "Seleccione la profesión del representante legal."),
    legalRepProfessionOther: z.string().optional(),
    legalRepPosition: z.string().min(1, "Seleccione el cargo del representante legal."),
    legalRepPositionOther: z.string().optional(),
    legalRepDesignation: z.string().min(1, "Seleccione la designación del representante legal."),
    isPEP: z.enum(["si", "no"], { required_error: "Indique si tiene vinculación PEP." }),
    pepPosition: z.string().optional(),
    pepInstitution: z.string().optional(),
    pepCountry: z.string().optional(),

    // Econ
    averageIncome: z.string().optional(),
    annualIncome: z.string().optional(),
    incomeUSD: z.string().optional(),
    fundsOrigin: z.string().min(1, "Indique el origen de los fondos."),

    // Files
    commercialRegistryFile: fileSchema,
    legalRepIdFile: fileSchema,
    shareholderAssemblyFile: fileSchema,
    authorizedSignaturesFile: fileSchema,
    shareholderListFile: fileSchema,
    financialStatementsFile: fileSchema,

    // Declarations
    declaration: z.boolean().refine(val => val === true, "Debe aceptar la declaración de veracidad."),
    declaration2: z.boolean().refine(val => val === true, "Debe aceptar la declaración de licitud de fondos (Ley 155-17)."),
    authorization: z.boolean().refine(val => val === true, "Debe aceptar la autorización de verificación."),
    declaration4: z.boolean().refine(val => val === true, "Debe aceptar el compromiso de actualización de datos."),

    signature: z.string().min(1, "Debe realizar su firma digital antes de enviar."),
});

export type PersonaJuridicaData = z.infer<typeof personaJuridicaSchema>;

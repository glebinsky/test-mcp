import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { makeAPIRequest, fetchSecurityTypes } from './utils.js';

const FINNHUB_API_TOKEN = process.env.FINNHUB_API_TOKEN;
const FINNHUB_API_BASE = "https://finnhub.io/api/v1";

const securityTypes = await fetchSecurityTypes();

export function createFinnHubServer() {
  const server = new McpServer({
    name: "FinnHub",
    version: "1.0.0"
  });

  server.registerTool(
    "get_stock_symbols",
    {
      description: "Get stock symbols",
      inputSchema: z.object({
        exchange: z.string().describe("exchange code").default('US'),
        securityType: z.enum(securityTypes).describe("security type").optional(),
        mic: z.enum(micCodes).describe("MIC code").default("XNYS"),
        currency: z.enum(currencyCodes).describe("currency").default("USD"),
      }),
      outputSchema: z.array(z.object({
        currency: z.string(),
        description: z.string(),
        displaySymbol: z.string(),
        figi: z.string(),
        isin: z.string(),
        mic: z.string(),
        shareClassFIGI: z.string(),
        symbol: z.string(),
        symbol2: z.string(),
        type: z.string(),
      })),
    },
    async ({ exchange, securityType, mic, currency }) => {
      const url = `${FINNHUB_API_BASE}/stock/symbol`;
      const headers = {
        "X-Finnhub-Token": FINNHUB_API_TOKEN,
        "Content-Type": "application/json",
      };
      const params = new URLSearchParams({ exchange, currency });
      if(securityType) params.set("securityType", securityType)
      if(mic) params.set("mic", mic)

      const response = await makeAPIRequest(`${url}?${params}`, headers)

      if (!response) {
        return {
          content: [
            {
              type: "text",
              text: "Failed to retrieve stock symbols"
            }
          ],
          isError: true
        };
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response),
          }
        ],
        structuredContent: response,
        isError: false
      };
    }
  );
  return server;
}

const micCodes = [
  "XNYS",   // NYSE
  "XNAS",   // Nasdaq
  "XNGS",   // Nasdaq GS
  "XASE",   // NYSE American
  "BATS",   // Cboe BZX
  "ARCX",   // Cboe ARCA
  "IEXG",   // IEX
  "XNMS",   // NYSE MarketSite
  "XNCM",   // NYSE Chicago
  "OTCM",   // OTC Markets (Pink)
  "OOTC",   // OTC (Pink Current)
];

const currencyCodes = [
  "AED", // UAE dirham
  "AFN", // Afghan afghani
  "ALL", // Albanian lek
  "AMD", // Armenian dram
  "AOA", // Angolan kwanza
  "ARS", // Argentine peso
  "AUD", // Australian dollar
  "AWG", // Aruban florin
  "AZN", // Azerbaijani manat
  "BAM", // Convertible mark
  "BBD", // Barbados dollar
  "BDT", // Bangladeshi taka
  "BHD", // Bahraini dinar
  "BIF", // Burundian franc
  "BMD", // Bermudian dollar
  "BND", // Brunei dollar
  "BOB", // Boliviano
  "BOV", // Bolivian Mvdol (funds)
  "BRL", // Brazilian real
  "BSD", // Bahamian dollar
  "BTN", // Bhutanese ngultrum
  "BWP", // Botswana pula
  "BYN", // Belarusian ruble
  "BZD", // Belize dollar
  "CAD", // Canadian dollar
  "CDF", // Congolese franc
  "CHE", // WIR euro (complementary)
  "CHF", // Swiss franc
  "CHW", // WIR franc (complementary)
  "CLF", // Unidad de Fomento (funds)
  "CLP", // Chilean peso
  "CNY", // Renminbi
  "COP", // Colombian peso
  "COU", // UVR (funds)
  "CRC", // Costa Rican colón
  "CUP", // Cuban peso
  "CVE", // Cape Verdean escudo
  "CZK", // Czech koruna
  "DJF", // Djiboutian franc
  "DKK", // Danish krone
  "DOP", // Dominican peso
  "DZD", // Algerian dinar
  "EGP", // Egyptian pound
  "ERN", // Eritrean nakfa
  "ETB", // Ethiopian birr
  "EUR", // Euro
  "FJD", // Fiji dollar
  "FKP", // Falkland Islands pound
  "GBP", // Pound sterling
  "GEL", // Georgian lari
  "GHS", // Ghanaian cedi
  "GIP", // Gibraltar pound
  "GMD", // Gambian dalasi
  "GNF", // Guinean franc
  "GTQ", // Guatemalan quetzal
  "GYD", // Guyanese dollar
  "HKD", // Hong Kong dollar
  "HNL", // Honduran lempira
  "HTG", // Haitian gourde
  "HUF", // Hungarian forint
  "IDR", // Indonesian rupiah
  "ILS", // Israeli new shekel
  "INR", // Indian rupee
  "IQD", // Iraqi dinar
  "IRR", // Iranian rial
  "ISK", // Icelandic króna
  "JMD", // Jamaican dollar
  "JOD", // Jordanian dinar
  "JPY", // Japanese yen
  "KES", // Kenyan shilling
  "KGS", // Kyrgyzstani som
  "KHR", // Cambodian riel
  "KMF", // Comoro franc
  "KPW", // North Korean won
  "KRW", // South Korean won
  "KWD", // Kuwaiti dinar
  "KYD", // Cayman Islands dollar
  "KZT", // Kazakhstani tenge
  "LAK", // Lao kip
  "LBP", // Lebanese pound
  "LKR", // Sri Lankan rupee
  "LRD", // Liberian dollar
  "LSL", // Lesotho loti
  "LYD", // Libyan dinar
  "MAD", // Moroccan dirham
  "MDL", // Moldovan leu
  "MGA", // Malagasy ariary
  "MKD", // Macedonian denar
  "MMK", // Myanmar kyat
  "MNT", // Mongolian tögrög
  "MOP", // Macanese pataca
  "MRU", // Mauritanian ouguiya
  "MUR", // Mauritian rupee
  "MVR", // Maldivian rufiyaa
  "MWK", // Malawian kwacha
  "MXN", // Mexican peso
  "MXV", // Mexican UDI (funds)
  "MYR", // Malaysian ringgit
  "MZN", // Mozambican metical
  "NAD", // Namibian dollar
  "NGN", // Nigerian naira
  "NIO", // Nicaraguan córdoba
  "NOK", // Norwegian krone
  "NPR", // Nepalese rupee
  "NZD", // New Zealand dollar
  "OMR", // Omani rial
  "PAB", // Panamanian balboa
  "PEN", // Peruvian sol
  "PGK", // Papua New Guinean kina
  "PHP", // Philippine peso
  "PKR", // Pakistani rupee
  "PLN", // Polish złoty
  "PYG", // Paraguayan guaraní
  "QAR", // Qatari riyal
  "RON", // Romanian leu
  "RSD", // Serbian dinar
  "RUB", // Russian ruble
  "RWF", // Rwandan franc
  "SAR", // Saudi riyal
  "SBD", // Solomon Islands dollar
  "SCR", // Seychelles rupee
  "SDG", // Sudanese pound
  "SEK", // Swedish krona
  "SGD", // Singapore dollar
  "SHP", // Saint Helena pound
  "SLE", // Sierra Leonean leone
  "SOS", // Somali shilling
  "SRD", // Surinamese dollar
  "SSP", // South Sudanese pound
  "STN", // Dobra
  "SVC", // Salvadoran colón
  "SYP", // Syrian pound
  "SZL", // Swazi lilangeni
  "THB", // Thai baht
  "TJS", // Tajikistani somoni
  "TMT", // Turkmenistan manat
  "TND", // Tunisian dinar
  "TOP", // Tongan paʻanga
  "TRY", // Turkish lira
  "TTD", // Trinidad and Tobago dollar
  "TWD", // New Taiwan dollar
  "TZS", // Tanzanian shilling
  "UAH", // Ukrainian hryvnia
  "UGX", // Ugandan shilling
  "USD", // US dollar
  "UYI", // Uruguay Peso en Unidades Indexadas (funds)
  "UYU", // Uruguayan peso
  "UZS", // Uzbekistan som
  "VES", // Venezuelan bolívar soberano
  "VND", // Vietnamese đồng
  "VUV", // Vanuatu vatu
  "WST", // Samoan tala
  "XAF", // CFA franc BEAC
  "XCD", // East Caribbean dollar
  "XDR", // Special Drawing Rights (IMF)
  "XOF", // CFA franc BCEAO
  "XPF", // CFP franc
  "XSU", // Sucre
  "XUA", // ADB Unit of Account
  "YER", // Yemeni rial
  "ZAR", // South African rand
  "ZMW", // Zambian kwacha
  "ZWG", // Zimbabwean dollar
];

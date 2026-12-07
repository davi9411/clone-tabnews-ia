import { prefetchDNS } from "react-dom";
import Confetti from "./confetti";

const API =
  "https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1&strategy=new";

// A página é gerada uma vez e renovada no máximo a cada 60 s, em vez de
// esperar a API do TabNews a cada acesso. O número pode ter até 1 min de atraso.
async function totalConteudos() {
  try {
    const res = await fetch(API, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const total = Number(res.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  prefetchDNS("https://www.tabnews.com.br");
  const total = await totalConteudos();

  return (
    <main className="construcao">
      <Confetti />
      <h1>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto.
      </h1>
      {total !== null && (
        <p className="total">
          <strong>{total.toLocaleString("pt-BR")}</strong> conteúdos publicados
          no TabNews até agora.
        </p>
      )}
      <a className="botao" href="https://www.tabnews.com.br">
        Visitar o TabNews
      </a>
    </main>
  );
}

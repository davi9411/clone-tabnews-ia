const nomes = ["Davi", "Luana", "Dentinho"];

export default function Home() {
  return (
    <main>
      <h1>Nomes</h1>
      <ul>
        {nomes.map((nome) => (
          <li key={nome}>{nome}</li>
        ))}
      </ul>
    </main>
  );
}

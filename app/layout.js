import "./globals.css";

export const metadata = {
  title: "clone-tabnews-ia",
  description: "Reimplementação do TabNews com IA nativa",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

# A Convenhíblia — leitor digital
Versão 0.1.0

Este projeto apresenta a obra satírica **A Convenhíblia — As Sagradas Escrituras do Convenhanismo** em um site estático, em português, sem dependências de execução, cadastro, banco de dados ou serviços externos.

## Como abrir

1. Extraia o ZIP mantendo todos os diretórios.
2. Abra `index.html` em um navegador moderno.

Para testar pelo protocolo HTTP, abra um terminal na pasta do projeto:

```sh
python -m http.server 8080
```

No Windows, também é possível usar `py -m http.server 8080`. Depois, acesse http://localhost:8080.

### Publicar em hospedagem estática

Envie **todo o conteúdo** desta pasta para a raiz pública da sua hospedagem (por exemplo, Cloudflare Pages, GitHub Pages, Netlify ou Hostinger). Não há etapa de build: o arquivo de entrada é `index.html`. A navegação de leitura usa fragmentos de URL, por exemplo, `#ler/8`, e não exige redirecionamentos.

O site não foi publicado automaticamente. Revise a experiência no seu navegador e divulgue somente após aprovar a edição.

## Recursos

- Página de apresentação, capa original e links de download.
- Leitura das 56 páginas originais em imagens WebP de alta resolução, sem depender do visualizador PDF do navegador.
- Leitura em modo texto extraído com formatação simplificada.
- Sumário navegável dos livros e capítulos, com destino manualmente conferido no PDF.
- Ir diretamente a uma página, avançar e voltar, navegação por setas do teclado.
- Busca no sumário e indicador de progresso.
- Tema do leitor e retomada da última página usando armazenamento local.
- PDF original integral, disponível por link direto.

## Arquivos principais

- `index.html`: estrutura e links.
- `styles.css`: estilos responsivos.
- `app.js`: leitor, sumário, navegação e preferências.
- `book-data.js`: texto extraído para o modo texto e acessibilidade.
- `assets/A_Convenhiblia_Convenhanismo.pdf`: PDF original, preservado byte a byte.
- `assets/pages/`: 56 páginas rasterizadas da obra.
- `assets/cover.webp`: capa original rasterizada.

## Validação

Foram conferidos a sintaxe JavaScript, os caminhos de recursos, a integridade dos 56 arquivos de página, a resposta HTTP dos arquivos e a identidade do PDF. A conferência do navegador automatizado não pôde ser concluída no ambiente de criação; deve ser feita antes da publicação.

O PDF permanece intacto. O modo texto vem da extração do PDF: pode apresentar quebras de linha de paginação e hifenização do documento de origem. O progresso e as preferências dependem da disponibilidade do armazenamento local no navegador.

## SHA-256 do PDF preservado

`08e94fa59f970ebeccc08a5f129dcc9f4c832be5576401101d965925b6a8e8c4`

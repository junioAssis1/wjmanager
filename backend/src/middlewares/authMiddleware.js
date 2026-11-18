import jwt from "jsonwebtoken";

export function verificarToken(req, res, next) {
    // 1. O token geralmente vem no cabeçalho (header) chamado "Authorization"
    const authHeader = req.headers.authorization;

    // Se o usuário não enviou o cabeçalho, barramos na hora
    if (!authHeader) {
        return res.status(401).json({ mensagem: "Acesso negado. Token não fornecido." });
    }

    // O padrão da indústria é enviar o token assim: "Bearer eyJhbGciOi..."
    // Então, separamos a palavra "Bearer" do token em si
    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ mensagem: "Acesso negado. Token malformado." });
    }

    try {
        // 2. Usamos a chave secreta para abrir o token e ver se é válido
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Pegamos os dados que estavam dentro do token (id e nome do usuário)
        // e penduramos na requisição (req). Assim, os controllers saberão QUEM fez a requisição.
        req.usuario = decoded;

        // 4. A mágica do middleware: chamamos o next() para deixar a requisição passar!
        next();
    } catch (error) {
        // Se o token for falso, tiver sido alterado ou estiver expirado, cai aqui.
        return res.status(401).json({ mensagem: "Token inválido ou expirado." });
    }
}
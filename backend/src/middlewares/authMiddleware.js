import jwt from "jsonwebtoken";

export function verificarToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || typeof authHeader !== "string") {
        return res.status(401).json({ mensagem: "Acesso negado. Token não fornecido." });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ mensagem: "Acesso negado. Token malformado." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ mensagem: "Token inválido ou expirado." });
    }
}

/**
 * Em produção, o cadastro de novos usuários exige autenticação JWT
 * (a menos que ALLOW_PUBLIC_REGISTER=true seja definido explicitamente).
 * Em desenvolvimento/testes locais, mantém o cadastro aberto para facilitar testes.
 */
export function permitirCadastroUsuario(req, res, next) {
    const emProducao = process.env.NODE_ENV === "production";
    const cadastroPublicoLiberado = process.env.ALLOW_PUBLIC_REGISTER === "true";

    if (emProducao && !cadastroPublicoLiberado) {
        return verificarToken(req, res, next);
    }

    return next();
}

import type { Handler } from "@netlify/functions";
import nodemailer from "nodemailer";
const corsHeaders = {
    "Content-Type": "application/json",
};

function response(statusCode: number, data: object, origin?: string) {
    return {
        statusCode,
        headers: {
            ...corsHeaders,
            ...(origin ? {
                "Access-Control-Allow-Origin": origin,
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Vary": "Origin",
            } : {}),
        },
        body: JSON.stringify(data),
    };
}

export const handler: Handler = async (event) => {
    const origin = event.headers.origin || event.headers.Origin;
    const allowedOrigin = process.env.ALLOWED_ORIGIN;

    if (origin && origin !== allowedOrigin) {
        return response(403, {
            error: "Origem não autorizada."
        });
    }

    if (event.httpMethod === "OPTIONS") {
        return {
            statusCode: 204,
            headers: {
                ...corsHeaders,
                "Access-Control-Allow-Origin": allowedOrigin || "",
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
            },
            body: "",
        };
    }

    if (event.httpMethod !== "POST") {
        return response(405, {
            error: "Método não permitido."
        }, allowedOrigin);
    }

    try {
        if (!event.body) {
            return response(400, {
                error: "Nenhum dado foi enviado."
            }, allowedOrigin);
        }

        const { email, message } = JSON.parse(event.body);

        if (
            typeof email !== "string" ||
            typeof message !== "string" ||
            !email.trim() ||
            !message.trim()
        ) {
            return response(400, {
                error: "Preencha o e-mail e a mensagem."
            }, allowedOrigin);
        }

        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT);
        const secure = process.env.SMTP_SECURE === "true";
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const contactEmail = process.env.CONTACT_EMAIL;

        if (!host || !port || !user || !pass || !contactEmail) {
            throw new Error("Configurações SMTP incompletas.");
        }

        const transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: {
                user,
                pass,
            },
        });

        await transporter.sendMail({
            from: `"Vanusa Doces & Sabores" <${user}>`,
            to: contactEmail,
            replyTo: email.trim(),
            subject: "Nova mensagem pelo site Vanusa Doces & Sabores",
            text: `
Nova mensagem recebida pelo site.

E-mail do cliente: ${email}

Mensagem:
${message}
            `,
        });

        return response(200, {
            success: true,
            message: "Mensagem enviada com sucesso!"
        }, allowedOrigin);

    } catch (error) {
        console.error("Erro ao enviar e-mail:", error);

        return response(500, {
            error: "Não foi possível enviar sua mensagem. Tente novamente."
        }, allowedOrigin);
    }
};

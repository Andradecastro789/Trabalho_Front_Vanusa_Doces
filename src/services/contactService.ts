
interface ContactData {
    email: string;
    message: string;
}

export async function sendContactEmail(data: ContactData) {
    const response = await fetch("/api/send-email", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)
    });

    const responseText = await response.text();

    let result: { error?: string; message?: string } = {};

    if (responseText) {
        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error("O servidor retornou uma resposta inválida.");
        }
    }

    if (!response.ok) {
        throw new Error(
            result.error || "Erro ao enviar mensagem."
        );
    }

    return result;
}

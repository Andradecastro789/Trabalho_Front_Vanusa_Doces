
import { useState, type FormEvent } from "react";
import { sendContactEmail } from "../services/contactService";
import "../styles/contact.css";

export default function Contact() {
    const [email, setEmail] = useState("");
    const [motivo, setMotivo] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [sucesso, setSucesso] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setEnviando(true);
        setFeedback("");
        setSucesso(false);

        try {
            await sendContactEmail({
                email,
                message: motivo
            });

            setFeedback("Mensagem enviada com sucesso! Obrigado pelo contato.");
            setSucesso(true);

            setEmail("");
            setMotivo("");
        } catch (error) {
            setFeedback(
                error instanceof Error
                    ? error.message
                    : "Não foi possível enviar sua mensagem. Tente novamente."
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <section id="contact" className="contact-section">
            <div className="container">

                <header className="contact-header">
                    <p>ENVIE SUA DÚVIDA</p>

                    <h2>Entre em contato</h2>

                    <span>
                        Entre em contato, estamos dispostos a tirar qualquer
                        dúvida! Seja para solicitar um orçamento ou esclarecer
                        uma dúvida técnica sobre algum de nossos produtos,
                        estaremos à disposição para responder. 😎
                    </span>
                </header>

                <form className="contact-form" onSubmit={handleSubmit}>

                    <label htmlFor="email">
                        Seu melhor e-mail
                    </label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Digite seu melhor e-mail"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />

                    <label htmlFor="motivo">
                        Motivo do contato
                    </label>

                    <textarea
                        id="motivo"
                        name="motivo"
                        placeholder="Ex: Gostei muito do produto X. Poderia me enviar seu orçamento?"
                        rows={5}
                        value={motivo}
                        onChange={(event) => setMotivo(event.target.value)}
                        required
                    />

                    <button type="submit" disabled={enviando}>
                        {enviando ? "Enviando..." : "Enviar mensagem"}
                    </button>

                    {feedback && (
                        <p
                            className={`contact-feedback ${sucesso ? "success" : "error"}`}
                            role="status"
                            aria-live="polite"
                        >
                            {feedback}
                        </p>
                    )}

                </form>

            </div>
        </section>
    );
}

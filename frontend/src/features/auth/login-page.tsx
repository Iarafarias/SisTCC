import { useState } from "react";
import type { FormEvent } from "react";
import { LockKeyhole, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import illustration from "../../assets/ilustracao.png";
import logoUfc from "../../assets/logotipo-ufc-horizontal-color.png";
import { useAuth } from "./auth-context";
import styles from "./login-page.module.css";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login({ email, password });

      if (email.includes("coordenacao")) {
        navigate("/coord/dashboard");
      } else if (email.includes("joao")) {
        navigate("/advisor/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch {
      setError("Credenciais inválidas. Verifique usuário e senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.illustrationPanel} aria-hidden="true">
        <img src={illustration} alt="" className={styles.illustrationImage} />
      </section>

      <section className={styles.formPanel}>
        <div className={styles.brandRow}>
          <img src={logoUfc} alt="Universidade Federal do Ceará, Campus de Crateús" className={styles.ufcLogo} />
          <span className={styles.brandDivider} aria-hidden="true" />
          <div className={styles.sisBrand} aria-label="SisTCC">
            <strong>SIS</strong>
            <span>TCC</span>
          </div>
        </div>

        <div className={styles.formCard}>
          <h1 className={styles.title}>Entre</h1>

          <form className={styles.form} onSubmit={onSubmit}>
            <label className={styles.field}>
              <span className={styles.srOnly}>Usuário</span>
              <div className={styles.inputShell}>
                <UserRound className={styles.inputIcon} size={18} aria-hidden="true" />
                <input
                  className={styles.input}
                  type="text"
                  name="email"
                  autoComplete="username"
                  placeholder="Usuário"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </label>

            <label className={styles.field}>
              <span className={styles.srOnly}>Senha</span>
              <div className={styles.inputShell}>
                <LockKeyhole className={styles.inputIcon} size={18} aria-hidden="true" />
                <input
                  className={styles.input}
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </label>

            {error ? (
              <p className={styles.errorMessage} role="alert">
                {error}
              </p>
            ) : null}

            <button className={styles.submitButton} type="submit" disabled={loading}>
              {loading ? "Entrando..." : "Login"}
            </button>

            <button className={styles.linkButton} type="button">
              Esqueceu a senha?
            </button>

            <button className={styles.linkButtonLarge} type="button">
              Crie uma nova conta
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

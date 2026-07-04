import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useToast } from "../../components/ui/toast";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User, Users } from "lucide-react";
import { useAdvisors } from "../../hooks/use-entities";
import styles from "./coord-user-create-page.module.css";

export function CoordUserCreatePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("ADVISOR");
  const [advisorId, setAdvisorId] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const isStudentRole = role === "STUDENT";

  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const advisorsQ = useAdvisors({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });

  useEffect(() => {
    if (!isStudentRole) {
      setAdvisorId("");
      setRegistrationNumber("");
    }
  }, [isStudentRole]);

  const mutation = useMutation({
    mutationFn: async (payload: {
      name: string;
      email: string;
      password: string;
      role: string;
      advisorId?: string;
      registrationNumber?: string;
    }) => {
      let createdUser: any;
      try {
        const { data } = await api.post("/users", {
          name: payload.name,
          email: payload.email,
          password: payload.password,
          role: payload.role,
        });
        createdUser = data;

        if (payload.role === "STUDENT") {
          await api.post("/students", {
            userId: data.id,
            advisorId: payload.advisorId,
            registrationNumber: payload.registrationNumber,
            status: "ACTIVE",
          });
        }

        return data;
      } catch (err) {
        // Compensating action: if user was created but student profile failed, remove user to avoid inconsistent records.
        if (createdUser?.id && payload.role === "STUDENT") {
          try {
            await api.delete(`/users/${createdUser.id}`);
          } catch {
            // Ignore rollback errors; the original error is more relevant to the user action.
          }
        }
        throw err;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["students"] });
      toast.show({ type: "success", message: "Usuário criado com sucesso" });
      navigate("/coord/users");
    },
    onError: (err: any) => {
      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message;
      let msg = serverMessage ?? "Erro ao criar usuário";

      if (status === 409) {
        msg = serverMessage ?? "E-mail já cadastrado";
      }

      setError(msg);
      toast.show({ type: "error", message: msg });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name || !email || !password || !role) {
      setError("Preencha todos os campos");
      return;
    }

    if (isStudentRole) {
      if (!advisorId) {
        setError("Selecione um orientador para o aluno");
        return;
      }

      if (!registrationNumber.trim()) {
        setError("Informe a matrícula do aluno");
        return;
      }
    }

    mutation.mutate({
      name,
      email,
      password,
      role,
      advisorId: isStudentRole ? advisorId : undefined,
      registrationNumber: isStudentRole ? registrationNumber.trim() : undefined,
    });
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button type="button" className={styles.backButton} onClick={() => navigate(-1)} aria-label="Voltar">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className={styles.title}>Criar usuário</h2>
          <p className={styles.subtitle}>Preencha os dados para criar um novo usuário no sistema.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className={styles.card}>
        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="name">
            <span className={styles.labelIcon}><User size={16} /></span>
            Nome
          </label>
          <div className={styles.fieldControl}>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
              placeholder="Digite o nome completo"
            />
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="email">
            <span className={styles.labelIcon}><Mail size={16} /></span>
            E-mail
          </label>
          <div className={styles.fieldControl}>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
              placeholder="Digite o e-mail"
            />
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="password">
            <span className={styles.labelIcon}><Lock size={16} /></span>
            Senha
          </label>
          <div className={styles.fieldControl}>
            <div className={styles.passwordWrap}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                placeholder="Digite a senha"
              />
              <button
                type="button"
                className={styles.eyeButton}
                aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="role">
            <span className={styles.labelIcon}><Users size={16} /></span>
            Perfil
          </label>
          <div className={styles.fieldControl}>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={styles.select}
            >
              <option value="COORDINATION">Coordenação</option>
              <option value="ADVISOR">Orientador</option>
              <option value="STUDENT">Aluno</option>
            </select>
          </div>
        </div>

        {isStudentRole ? (
          <>
            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="registrationNumber">
                Matrícula
              </label>
              <div className={styles.fieldControl}>
                <input
                  id="registrationNumber"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  className={styles.input}
                  placeholder="Ex.: 20230001"
                />
              </div>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="advisorId">
                Orientador
              </label>
              <div className={styles.fieldControl}>
                <select
                  id="advisorId"
                  value={advisorId}
                  onChange={(e) => setAdvisorId(e.target.value)}
                  className={styles.select}
                >
                  <option value="">Selecione um orientador</option>
                  {(advisorsQ.data?.data ?? []).map((advisor: any) => (
                    <option key={advisor.id} value={advisor.id}>
                      {advisor.user?.name ?? advisor.id}
                    </option>
                  ))}
                </select>
                {advisorsQ.isLoading ? <p className={styles.error}>Carregando orientadores...</p> : null}
                {!advisorsQ.isLoading && (advisorsQ.data?.data ?? []).length === 0 ? (
                  <p className={styles.error}>Nenhum orientador encontrado. Cadastre um orientador antes de criar alunos.</p>
                ) : null}
              </div>
            </div>
          </>
        ) : null}

        {error ? <p className={styles.error}>{error}</p> : null}

        <footer className={styles.footer}>
          <button type="button" onClick={() => navigate(-1)} className={styles.cancelButton}>
            Cancelar
          </button>
          <button type="submit" disabled={mutation.status === "pending"} className={styles.submitButton}>
            {mutation.status === "pending" ? "Criando..." : "Criar usuário"}
          </button>
        </footer>
      </form>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useUsers } from "../../hooks/use-entities";
import { useToast } from "../../components/ui/toast";
import { useAuth } from "../../features/auth/auth-context";
import { ArrowLeft, BriefcaseBusiness, CircleAlert, User, UsersRound } from "lucide-react";
import styles from "./coord-advisors-create-page.module.css";

export function CoordAdvisorCreatePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: usersData } = useUsers({ role: "ADVISOR", isActive: true, limit: 100, sortBy: "name", sortOrder: "asc" });
  const { user } = useAuth();
  const toast = useToast();

  const [userId, setUserId] = useState("");
  const [expertiseArea, setExpertiseArea] = useState("");
  const [maxAdvisees, setMaxAdvisees] = useState<number | "">(20);

  const mutation = useMutation({
    mutationFn: async (payload: { userId: string; expertiseArea?: string; maxAdvisees?: number }) => {
      const { data } = await api.post("/advisors", payload);
      return data;
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: ["advisors"] });
      toast.show({ type: "success", message: "Orientador criado com sucesso" });
      navigate("/coord/advisors");
    },
    onError(err: any) {
      toast.show({ type: "error", message: err?.response?.data?.message ?? "Erro ao criar orientador" });
    },
  });

  const canSubmit = !!userId && mutation.status !== "pending";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button type="button" className={styles.backButton} onClick={() => navigate(-1)} aria-label="Voltar">
          <ArrowLeft size={20} />
        </button>

        <div>
          <h2 className={styles.title}>Novo Orientador</h2>
          <p className={styles.subtitle}>Cadastre um novo orientador no sistema</p>
        </div>
      </header>

      {!user || user.role !== "COORDINATION" ? (
        <p className={styles.errorText}>Sem permissão para criar orientadores.</p>
      ) : null}

      <form
        className={styles.card}
        onSubmit={(e) => {
          e.preventDefault();
          if (!canSubmit) return;
          mutation.mutate({
            userId,
            expertiseArea: expertiseArea || undefined,
            maxAdvisees: typeof maxAdvisees === "number" ? maxAdvisees : undefined,
          });
        }}
      >
        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="userId">
            <span className={styles.iconWrap}><User size={16} /></span>
            Usuário
          </label>
          <div className={styles.fieldControl}>
            <select id="userId" value={userId} onChange={(e) => setUserId(e.target.value)} className={styles.select}>
              <option value="">Selecione um usuário</option>
              {(usersData?.data ?? []).map((u: any) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="expertiseArea">
            <span className={styles.iconWrap}><BriefcaseBusiness size={16} /></span>
            Área de atuação
          </label>
          <div className={styles.fieldControl}>
            <input
              id="expertiseArea"
              value={expertiseArea}
              onChange={(e) => setExpertiseArea(e.target.value)}
              className={styles.input}
              placeholder="Ex.: Engenharia de Software"
            />
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="maxAdvisees">
            <span className={styles.iconWrap}><UsersRound size={16} /></span>
            Máximo de orientandos
          </label>
          <div className={styles.fieldControl}>
            <input
              id="maxAdvisees"
              type="number"
              value={maxAdvisees}
              onChange={(e) => setMaxAdvisees(e.target.value ? Number(e.target.value) : "")}
              className={styles.input}
              min={1}
            />
          </div>
        </div>

        <div className={styles.infoBox}>
          <CircleAlert size={16} />
          <span>Defina quantos orientandos este orientador poderá supervisionar simultaneamente.</span>
        </div>

        <footer className={styles.footer}>
          <button type="button" className={styles.cancelButton} onClick={() => navigate(-1)}>
            Cancelar
          </button>
          <button type="submit" disabled={!canSubmit} className={styles.submitButton}>
            {mutation.status === "pending" ? "Criando..." : "Criar orientador"}
          </button>
        </footer>
      </form>
    </div>
  );
}

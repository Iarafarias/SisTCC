import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useToast } from "../../components/ui/toast";
import { useAuth } from "../../features/auth/auth-context";
import { ArrowLeft, BriefcaseBusiness, Mail, User, UsersRound } from "lucide-react";
import styles from "./coord-advisors-edit-page.module.css";

export function CoordAdvisorEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["advisor", id],
    queryFn: async () => {
      const { data } = await api.get(`/advisors/${id}`);
      return data;
    },
    enabled: !!id,
  });

  const [expertiseArea, setExpertiseArea] = useState<string>(data?.expertiseArea ?? "");
  const [maxAdvisees, setMaxAdvisees] = useState<number | "">(data?.maxAdvisees ?? "");

  useEffect(() => {
    if (!isLoading && data) {
      setExpertiseArea(data.expertiseArea ?? "");
      setMaxAdvisees(data.maxAdvisees ?? "");
    }
  }, [isLoading, data]);

  const mutation = useMutation({
    mutationFn: async (payload: { expertiseArea?: string; maxAdvisees?: number }) => {
      const { data } = await api.patch(`/advisors/${id}`, payload);
      return data;
    },
    onSuccess() {
      qc.invalidateQueries({ queryKey: ["advisors"] });
      qc.invalidateQueries({ queryKey: ["advisor", id] });
      toast.show({ type: "success", message: "Orientador atualizado" });
      navigate("/coord/advisors");
    },
    onError(err: any) {
      toast.show({ type: "error", message: err?.response?.data?.message ?? "Erro ao atualizar orientador" });
    },
  });

  if (isLoading) return <p className={styles.loadingText}>Carregando orientador...</p>;

  if (!user || user.role !== "COORDINATION") {
    return <p className={styles.errorText}>Sem permissão para editar orientadores.</p>;
  }

  const canSubmit = mutation.status !== "pending";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button type="button" className={styles.backButton} onClick={() => navigate(-1)} aria-label="Voltar">
          <ArrowLeft size={20} />
        </button>

        <div>
          <h2 className={styles.title}>Editar Orientador</h2>
          <p className={styles.subtitle}>Atualize as informações do orientador.</p>
        </div>
      </header>

      <form
        className={styles.card}
        onSubmit={(e) => {
          e.preventDefault();
          if (!canSubmit) return;
          mutation.mutate({
            expertiseArea: expertiseArea || undefined,
            maxAdvisees: typeof maxAdvisees === "number" ? maxAdvisees : undefined,
          });
        }}
      >
        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="advisorUser">
            <span className={styles.iconWrap}><User size={16} /></span>
            Usuário
          </label>
          <div className={styles.fieldControl}>
            <input id="advisorUser" value={data.user?.name ?? ""} disabled className={`${styles.input} ${styles.readOnlyInput}`} />
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="advisorEmail">
            <span className={styles.iconWrap}><Mail size={16} /></span>
            E-mail
          </label>
          <div className={styles.fieldControl}>
            <input id="advisorEmail" value={data.user?.email ?? ""} disabled className={`${styles.input} ${styles.readOnlyInput}`} />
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

        <footer className={styles.footer}>
          <button type="button" onClick={() => navigate(-1)} className={styles.cancelButton}>
            Cancelar
          </button>
          <button type="submit" disabled={!canSubmit} className={styles.submitButton}>
            {mutation.status === "pending" ? "Salvando..." : "Salvar alterações"}
          </button>
        </footer>
      </form>
    </div>
  );
}

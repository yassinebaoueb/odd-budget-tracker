import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Database } from "@/types/database";
import { toast } from "sonner";

export type Municipality = Database["public"]["Tables"]["municipalities"]["Row"];
export type Governorate = Database["public"]["Tables"]["governorates"]["Row"];

export type MunicipalityWithGovernorate = Municipality & {
  governorates: { name_fr: string } | null;
};

export function useMunicipalities() {
  const [municipalities, setMunicipalities] = useState<MunicipalityWithGovernorate[]>([]);
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [muniResponse, govResponse] = await Promise.all([
        supabase
          .from("municipalities")
          .select("*, governorates(name_fr)")
          .order("created_at", { ascending: false })
          .limit(500),
        supabase.from("governorates").select("*").order("name_fr").limit(24),
      ]);

      if (muniResponse.error) throw muniResponse.error;
      if (govResponse.error) throw govResponse.error;

      setMunicipalities(muniResponse.data as unknown as MunicipalityWithGovernorate[]);
      setGovernorates(govResponse.data);
    } catch (error: any) {
      console.error("Failed to fetch data:", error);
      toast.error(`Erreur de chargement: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addMunicipality = async (
    data: Database["public"]["Tables"]["municipalities"]["Insert"]
  ) => {
    try {
      const { data: newMunicipality, error } = await supabase
        .from("municipalities")
        .insert(data as any)
        .select("*, governorates(name_fr)")
        .single();

      if (error) throw error;

      setMunicipalities((current) => [
        newMunicipality as unknown as MunicipalityWithGovernorate,
        ...current,
      ]);
      toast.success("Commune ajoutée avec succès");
      return true;
    } catch (error: any) {
      console.error("Add error:", error);
      toast.error(`Erreur d'ajout: ${error.message}`);
      return false;
    }
  };

  const updateMunicipality = async (
    id: string,
    data: Database["public"]["Tables"]["municipalities"]["Update"]
  ) => {
    try {
      const { data: updatedMunicipality, error } = await supabase
        .from("municipalities")
        // @ts-ignore: Supabase type inference bug with update
        .update(data as any)
        .eq("id", id)
        .select("*, governorates(name_fr)")
        .single();

      if (error) throw error;

      setMunicipalities((current) =>
        current.map((m) =>
          m.id === id ? (updatedMunicipality as unknown as MunicipalityWithGovernorate) : m
        )
      );
      toast.success("Commune mise à jour avec succès");
      return true;
    } catch (error: any) {
      console.error("Update error:", error);
      toast.error(`Erreur de mise à jour: ${error.message}`);
      return false;
    }
  };

  const deleteMunicipality = async (id: string) => {
    try {
      const { error } = await supabase.from("municipalities").delete().eq("id", id);

      if (error) throw error;

      setMunicipalities((current) => current.filter((m) => m.id !== id));
      toast.success("Commune supprimée");
      return true;
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error(`Erreur de suppression: ${error.message}`);
      return false;
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    return updateMunicipality(id, { is_active: !currentStatus });
  };

  return {
    municipalities,
    governorates,
    isLoading,
    addMunicipality,
    updateMunicipality,
    deleteMunicipality,
    toggleStatus,
    refreshData: fetchData,
  };
}

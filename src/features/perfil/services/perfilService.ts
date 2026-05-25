import { UserProfile } from "../types/perfil.types";
import { mockProfile } from "@/mocks/perfil.mock";

export const perfilService = {
  getProfile: (): UserProfile => {
    return mockProfile;
  },

  updateProfileImage: async (url: string): Promise<void> => {
    console.log("Imagen de perfil actualizada", url);
  },

  updateProfileData: async (data: Partial<UserProfile>): Promise<void> => {
    console.log("Datos de perfil actualizados", data);
  }
};

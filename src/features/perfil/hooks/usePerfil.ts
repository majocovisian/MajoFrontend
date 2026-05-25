import { useState, useCallback } from "react";
import { perfilService } from "../services/perfilService";
import { UserProfile } from "../types/perfil.types";

export function usePerfil() {
  const [profile, setProfile] = useState<UserProfile>(perfilService.getProfile());

  const updateAvatar = useCallback(async (url: string) => {
    await perfilService.updateProfileImage(url);
    setProfile(prev => ({ ...prev, avatarUrl: url }));
  }, []);

  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    await perfilService.updateProfileData(data);
    setProfile(prev => ({ ...prev, ...data }));
  }, []);

  return {
    profile,
    updateAvatar,
    updateProfile
  };
}

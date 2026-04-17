import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  display_name: string | null;
  tagline: string | null;
  bio: string | null;
  avatar_url: string | null;
  resume_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
}

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name, tagline, bio, avatar_url, resume_url, github_url, linkedin_url")
        .limit(1)
        .single();
      setProfile(data);
      setLoading(false);
    };
    fetch();
  }, []);

  return { profile, loading };
};

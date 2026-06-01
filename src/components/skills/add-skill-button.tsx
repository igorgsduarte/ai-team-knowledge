"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { addUserSkill } from "@/app/actions/user-skills";

type AddSkillButtonProps = {
  skillId: string;
};

export function AddSkillButton({ skillId }: AddSkillButtonProps) {
  const t = useTranslations("Skills");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onAdd(formData: FormData) {
    startTransition(async () => {
      await addUserSkill(formData);
      router.refresh();
    });
  }

  return (
    <form action={onAdd}>
      <input name="skillId" type="hidden" value={skillId} />
      <input name="level" type="hidden" value="intermediate" />
      <button className="pill-link" disabled={pending} type="submit">
        {pending ? t("adding") : t("addToProfile")}
      </button>
    </form>
  );
}

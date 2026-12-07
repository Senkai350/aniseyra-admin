import { useConfirm } from "openvue/useconfirm";

export function useConfirmAction() {
  const confirm = useConfirm();
  return (message: string): Promise<boolean> => new Promise(resolve => {
    confirm.require({
      header: "Подтверждение", message,
      acceptLabel: "Подтвердить", rejectLabel: "Отмена",
      acceptProps: { severity: "danger" }, rejectProps: { severity: "secondary", variant: "outlined" },
      accept: () => resolve(true), reject: () => resolve(false), onHide: () => resolve(false),
    });
  });
}

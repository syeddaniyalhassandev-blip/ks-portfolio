import Swal from "sweetalert2";

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3500,
  timerProgressBar: true,
  background: "#ffffff",
  color: "#171717",
  customClass: { popup: "admin-swal-toast" },
  didOpen: (toast) => {
    toast.addEventListener("mouseenter", Swal.stopTimer);
    toast.addEventListener("mouseleave", Swal.resumeTimer);
  },
});

export const toast = (icon, title, text) => Toast.fire({ icon, title, text });

/** Resolves to true if the user confirms. */
export async function confirmDialog({
  title,
  text,
  html,
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
}) {
  const result = await Swal.fire({
    title,
    text,
    html,
    customClass: { popup: "admin-swal", actions: "admin-swal-actions" },
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: danger,
    background: "#ffffff",
    color: "#171717",
    confirmButtonColor: danger ? "#dc2626" : "#1d6fb4",
    cancelButtonColor: "#f5f5f5",
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
  });
  return result.isConfirmed;
}

/** Asks for a web address. Resolves to the address, "" to remove the link, or null if cancelled. */
export async function linkDialog(current = "") {
  const result = await Swal.fire({
    title: "Link address",
    input: "url",
    inputValue: current,
    inputPlaceholder: "https://example.com",
    customClass: { popup: "admin-swal", actions: "admin-swal-actions" },
    showCancelButton: true,
    showDenyButton: Boolean(current),
    denyButtonText: "Remove link",
    reverseButtons: true,
    background: "#ffffff",
    color: "#171717",
    confirmButtonColor: "#1d6fb4",
    denyButtonColor: "#dc2626",
    cancelButtonColor: "#f5f5f5",
    confirmButtonText: "Save link",
    inputValidator: (v) => (v && !/^(https?:\/\/|mailto:|tel:)/i.test(v) ? "Start with https://" : null),
  });
  if (result.isConfirmed) return result.value || "";
  if (result.isDenied) return "";
  return null;
}

import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";

const VARIANT_STYLES = {
  success: { bg: "bg-success text-white", icon: <FiCheckCircle /> },
  error: { bg: "bg-danger text-white", icon: <FiAlertCircle /> },
  info: { bg: "bg-dark text-white", icon: <FiInfo /> },
};

export default function ToastList({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3 d-flex flex-column gap-2"
      style={{ zIndex: 1080, maxWidth: "360px", width: "100%" }}
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
        return (
          <div
            key={toast.id}
            className={`d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-3 shadow ${style.bg}`}
            role="status"
          >
            <div className="d-flex align-items-center gap-2 small fw-medium">
              <span className="fs-6 d-flex">{style.icon}</span>
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              className="btn btn-sm p-0 text-white opacity-75 border-0 bg-transparent"
              onClick={() => onDismiss(toast.id)}
              aria-label="Close notification"
            >
              <FiX />
            </button>
          </div>
        );
      })}
    </div>
  );
}

import React from "react";
import Modal from "react-modal";
function ModalCpn({ isOpen, children, onClose }) {
  const customStyles = {
    overlay: {
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      zIndex: 2000,
    },
    content: {
      top: "50%",
      left: "50%",
      right: "auto",
      bottom: "auto",
      marginRight: "-50%",
      transform: "translate(-50%, -50%)",
      width: "50%",
      maxWidth: "500px",
      maxHeight: "90vh",
      overflow: "auto",
      backgroundColor: "var(--card-background-color, #ffffff)",
      color: "var(--text-color, #333)",
      border: "1px solid var(--border-color, #e0e0e0)",
      borderRadius: "var(--border-radius, 12px)",
      padding: "24px",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
    },
  };
  return (
    <div>
      <Modal
        isOpen={isOpen}
        style={customStyles}
        contentLabel="Modal"
        onRequestClose={onClose}
        ariaHideApp={false}
      >
        {children}
      </Modal>
    </div>
  );
}

export default ModalCpn;

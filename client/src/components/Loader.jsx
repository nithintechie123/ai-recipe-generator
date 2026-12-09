function Loader({ message = "Loading..." }) {
  return (
    <div className="loader-container" role="status" aria-live="polite">
      <div className="spinner"></div>
      <p>{message}</p>
    </div>
  );
}

export default Loader;

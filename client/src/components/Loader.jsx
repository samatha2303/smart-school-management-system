function Loader({ label = 'Loading' }) {
  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      {/* <div className="spinner-border text-primary" aria-hidden="true" /> */}
      <span>{label}</span>
    </div>
  )
}

export default Loader

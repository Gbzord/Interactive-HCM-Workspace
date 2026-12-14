interface ScreenStateProps {
  loading: boolean;
  error: string | null;
  retry: () => void;
}

function ScreenState({ loading, error, retry }: ScreenStateProps) {
  if (loading) {
    return (
      <div className="screen-state" role="status">
        <span className="loading-indicator" aria-hidden="true" />
        Carregando dados da camada HCM...
      </div>
    );
  }

  if (error) {
    return (
      <div className="screen-error" role="alert">
        <div>
          <strong>Não foi possível carregar esta visualização.</strong>
          <p>{error}</p>
        </div>
        <button className="secondary-button" type="button" onClick={retry}>
          Tentar novamente
        </button>
      </div>
    );
  }

  return null;
}

export default ScreenState;

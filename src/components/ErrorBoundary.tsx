import { Component, type ReactNode } from 'react';
import { useTranslation } from '../i18n/Language';
import Icon from './Icon';

interface State {
  error: Error | null;
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <ErrorScreen error={this.state.error} />;
  }
}

function ErrorScreen({ error }: { error: Error }) {
    const t = useTranslation();
    return (
      <div className="container error-screen" role="alert">
        <div className="empty-icon" aria-hidden="true">
          <Icon name="anchor" size={34} />
        </div>
        <h1>{t('Bir şeyler ters gitti')}</h1>
        <p className="muted">{t('Uygulama beklenmedik bir hatayla karşılaştı. Sayfayı yenilemeyi dene; kayıtlı verilerin korunur.')}</p>
        <p className="small muted">{t('Ayrıntı:')} {error.message}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {t('Sayfayı yenile')}
        </button>
      </div>
    );
}

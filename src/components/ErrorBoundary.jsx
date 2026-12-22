import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('MCU Archive ErrorBoundary caught:', error);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback" role="alert">
          <div className="error-fallback-card">
            <AlertTriangle size={34} style={{ color: '#ED1D24' }} aria-hidden="true" />
            <h1 className="error-fallback-title">Something went wrong</h1>
            <p className="error-fallback-text">
              MCU Archive encountered an unexpected issue while rendering. Your saved progress in browser storage is safe.
            </p>
            <p className="error-fallback-detail">{this.state.message}</p>
            <button type="button" className="btn btn-primary" onClick={this.handleReload}>
              <RotateCcw size={15} aria-hidden="true" />
              Reload Archive
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

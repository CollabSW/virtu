import EmptyState from '../../../components/EmptyState';
import ErrorState from '../../../components/ErrorState';
import LoadingState from '../../../components/LoadingState';
import { getUserMessage } from '../../../services/httpError';

export default function ContentState({
  resource,
  loadingMessage,
  emptyTitle,
  emptyMessage,
  empty,
  children,
}) {
  if (resource.isLoading) return <LoadingState message={loadingMessage} />;
  if (resource.error && !resource.data) {
    return <ErrorState message={getUserMessage(resource.error)} onRetry={resource.reload} />;
  }
  if (empty) return <EmptyState title={emptyTitle} message={emptyMessage} />;
  return (
    <>
      {resource.error && (
        <ErrorState message={getUserMessage(resource.error)} onRetry={resource.refresh} />
      )}
      {children}
    </>
  );
}

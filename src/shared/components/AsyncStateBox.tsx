interface AsyncStateBoxProps {
  isLoading?: boolean
  error?: Error | null
  isEmpty?: boolean
  emptyMessage?: string
  onRetry?: () => void
}

export default function AsyncStateBox({
  isLoading,
  error,
  isEmpty,
  emptyMessage = 'Нічого не знайдено.',
  onRetry,
}: AsyncStateBoxProps) {
  if (isLoading) {
    return (
      <div className="state-box" role="status">
        <div className="spinner" />
        <p>Завантаження даних...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <p>Помилка: {error.message}</p>
        {onRetry && (
          <button type="button" className="btn btn-danger" onClick={onRetry}>
            Спробувати ще
          </button>
        )}
      </div>
    )
  }

  if (isEmpty) {
    return <div className="state-box">{emptyMessage}</div>
  }

  return null
}
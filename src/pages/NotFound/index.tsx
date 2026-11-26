import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button, Result } from 'antd'
import { ROUTE_PATHS } from '@/router/routes'

/** 404 页 */
export function NotFound() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <Result
      status="404"
      title="404"
      subTitle={t('notFound.title')}
      extra={
        <Button type="primary" onClick={() => navigate(ROUTE_PATHS.HOME)}>
          {t('notFound.back')}
        </Button>
      }
    />
  )
}

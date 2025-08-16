const BotEditor = React.lazy(() => import('./BotEditor/BotEditor'));
const BotDashboard = React.lazy(() => import('./Dashboard/BotDashboard'));
const BotSettings = React.lazy(() => import('./Settings/BotSettings'));

// Использование:
<Suspense fallback={<LoadingSpinner />}>
  <BotEditor />
</Suspense>
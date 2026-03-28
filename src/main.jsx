import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Provider } from 'react-redux';
import { store } from './store/Store';
import Spinner from './views/spinner/Spinner';
import './_mockApis';
import './utils/i18n';
import { Toaster } from 'react-hot-toast';
import './index.css'

const savedLogo = localStorage.getItem("companyFavicon");
const savedName = localStorage.getItem("companyName");

if (savedLogo) {
  const favicon = document.querySelector("link[rel='icon']");
  if (favicon) favicon.href = savedLogo;
}

if (savedName) {
  document.title = savedName;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <Suspense fallback={<Spinner />}>
      <Toaster />
      <App />
    </Suspense>
  </Provider>,
)

import { useEffect } from 'react';
import { installClickTracking } from '../utils/analytics';

const AnalyticsTracking = () => {
  useEffect(() => installClickTracking(), []);
  // Enhanced measurement already handles page views and history changes.
  return null;
};

export default AnalyticsTracking;

import { Redirect } from 'expo-router';

/**
 * The standalone deposit-payment step is bypassed for now: the backend has no
 * payment-intent endpoints yet, so bookings are created directly with an
 * optional saved payment method. This route stays only so old links don't 404.
 */
export default function Payment() {
  return <Redirect href="/home" />;
}

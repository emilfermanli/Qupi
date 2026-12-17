import { useRouter } from 'expo-router';

import { useDeletePaymentMethod, usePaymentMethods } from '@/features/bookings/api';
import { PaymentMethodsScreen } from '@/features/bookings/PaymentMethodsScreen';

export default function PaymentMethods() {
  const router = useRouter();
  const { data: methods, isLoading } = usePaymentMethods();
  const deleteMethod = useDeletePaymentMethod();

  return (
    <PaymentMethodsScreen
      methods={methods}
      loading={isLoading}
      onBack={() => router.back()}
      // Card creation & default selection are not exposed by the backend yet.
      onDelete={(id) => deleteMethod.mutate(id)}
    />
  );
}

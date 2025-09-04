import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { FontText } from '../utils/CustomFont';
import { getUserTransactions } from '../redux/static.slice/networks';
import { updateCashTransaction } from '../redux/static.slice/networks';
import Toast from 'react-native-toast-message';
type PropertyOption = {
  label: string;
  value: string;
};

type UserPaymentProps = {
  propertyData: PropertyOption[];
};
const CashCard: React.FC<UserPaymentProps> = ({ propertyData, propertyVal, dropdownName }) => {
  const [paymentData, setPaymentData] = useState<Array<any>>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [loadingTxn, setLoadingTxn] = React.useState<string | null>(null);

  const handleStatusUpdate = async (
    transId: string,
    status: 'Accept' | 'Reject',
  ) => {
    setLoadingTxn(transId);
    try {
      const response = await updateCashTransaction({
        transId,
        ownerStatus: status,
      });
      console.log('response in 36', JSON.stringify(response));
      Toast.show({
        type: 'success',
        text1: response?.message,
      });
      if (response.status) {
        console.log(`Transaction ${status}ed successfully`);
      } else {
        console.warn('Failed to update status:', response.message);
      }
    } catch (error) {
      console.error('Error updating transaction status:', error);
    } finally {
      setLoadingTxn(null);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchPayments = async () => {
      console.log("inside propertyVal", propertyVal);

      try {
        const response = await getUserTransactions({
          // proId: '67d9384e12f30d62b8f83bdc',
          proId: propertyVal ?? '', // <-- Using passed prop here
          status: 'pending',
        });
        if (isMounted) {
          if (
            response.status &&
            response.response?.data &&
            response.response.data.length > 0
          ) {
            const userDetailsArray = response.response.data[0].data;
            setPaymentData(userDetailsArray);
          } else {
            console.warn('Unexpected response structure:', response);
          }
        }
      } catch (error) {
        if (isMounted) console.error('Error fetching payments:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPayments();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ScrollView style={styles.container}>
      {paymentData.map((item: any, index: number) => (
        <View key={index} style={styles.card}>
          <Text style={styles.name}>{item.userDetails.name}</Text>
          <Text style={styles.complaintIdText}>
            {item.userDetails.phone} | {item.userDetails.email}
          </Text>
          <Text style={styles.name}>Rent - {item.amount}/-</Text>
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={() => handleStatusUpdate(item?._id, 'Accept')}
            >
              <Text style={styles.buttonText1}>
                {loadingTxn === item.txnRefNo ? 'Updating...' : 'Accept'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.rejectButton}
              onPress={() => handleStatusUpdate(item?._id, 'Reject')}>
              <Text style={styles.buttonText}>Reject</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 16, paddingHorizontal: 15 },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    elevation: 4,
  },
  name: { fontSize: 14, fontFamily: FontText.medium, marginBottom: 0 },
  actions: { flexDirection: 'row', marginTop: 10 },
  acceptButton: {
    backgroundColor: '#ffa726',
    padding: 0,
    borderRadius: 8,
    marginRight: 10,
    width: 88,
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#FFFFFF',
    padding: 0,
    borderRadius: 8,
    fontFamily: FontText.light,
    borderWidth: 1,
    borderColor: '#ffa726',
    width: 88,
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFB83A',
    fontFamily: FontText.medium,
    fontWeight: '400',
  },
  buttonText1: {
    color: '#FFFFFF',
    fontFamily: FontText.medium,
    fontWeight: '400',
  },
  complaintIdText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#555555',
  },
});

export default CashCard;

declare module 'react-native-get-sms-android' {
    const SmsAndroid: {
        list(
            filter: string,
            fail: (e: unknown) => void,
            success: (count: number, smsList: string) => void
        ): void;
    };
    export default SmsAndroid;
}
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

// Default Referral Policy (Fallback)
const DEFAULT_POLICY = {
  enabled: true,
  percentage: 10, // 10% commission
  minPlanStatus: 'active'
};

export const distributeReferralReward = functions.firestore
  .document('users/{userId}/transactions/{transactionId}')
  .onCreate(async (snap, context) => {
    const transactionData = snap.data();
    const userId = context.params.userId;
    const transactionId = context.params.transactionId;

    // 1. Validate: Must be a Credit (Recharge) and Successful
    if (transactionData.type !== 'Credit' || transactionData.status !== 'success') {
      return null;
    }

    // 2. Get the User who recharged
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();

    if (!userData || !userData.user || !userData.user.referredBy) {
      console.log(`User ${userId} has no referrer. Skipping.`);
      return null;
    }

    const referrerId = userData.user.referredBy;

    // 3. Get Referral Policy
    const policyRef = db.collection('appConfig').doc('referralPolicy');
    const policyDoc = await policyRef.get();
    const policy = policyDoc.exists ? policyDoc.data() : DEFAULT_POLICY;

    if (!policy || !policy.enabled) {
      console.log("Referral policy disabled.");
      return null;
    }

    // 4. Get Referrer Data
    const referrerRef = db.collection('users').doc(referrerId);
    const referrerDoc = await referrerRef.get();
    
    if (!referrerDoc.exists) {
      console.log(`Referrer ${referrerId} does not exist.`);
      return null;
    }

    const referrerData = referrerDoc.data();

    // 5. Check Eligibility (Optional: Check if referrer is active)
    // const today = new Date().toISOString().split('T')[0];
    // const referrerIsActive = (referrerData?.user?.expiryDate || '') >= today;
    // if (policy.minPlanStatus === 'active' && !referrerIsActive) return null;

    // 6. Calculate Reward
    const rechargeAmount = transactionData.amount || 0;
    const rewardAmount = rechargeAmount * (policy.percentage / 100);

    if (rewardAmount <= 0) return null;

    // 7. Update Referrer's Wallet (Atomic Transaction)
    try {
      await db.runTransaction(async (t) => {
        const latestReferrerDoc = await t.get(referrerRef);
        const latestReferrerData = latestReferrerDoc.data();
        
        if (!latestReferrerData) throw new Error("Referrer not found");

        const currentBalance = latestReferrerData.user.referralBalance || 0;
        const currentEarnings = latestReferrerData.user.referralEarnings || 0;
        const currentHistory = latestReferrerData.user.walletHistory || [];

        const rewardTx = {
          id: `REF_RWD_${transactionId}`,
          date: new Date().toISOString().split('T')[0],
          type: 'Credit',
          description: `Referral Reward: ${userData.user.userId || 'User'} Plan Activation`,
          amount: rewardAmount,
          referenceId: transactionId,
          timestamp: new Date().toISOString()
        };

        // Update Referrer
        t.update(referrerRef, {
          'user.referralBalance': currentBalance + rewardAmount,
          'user.referralEarnings': currentEarnings + rewardAmount,
          'user.walletHistory': [rewardTx, ...currentHistory]
        });

        // Optional: Mark the original transaction as "Commission Paid"
        t.update(snap.ref, {
          commissionPaid: true,
          commissionAmount: rewardAmount,
          referrerId: referrerId
        });
      });

      console.log(`Reward of ${rewardAmount} sent to ${referrerId}`);
    } catch (error) {
      console.error("Transaction failed: ", error);
    }

    return null;
  });

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function Terms() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-forward" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>عقد استخدام المنصة</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.contractHeader}>
          <Ionicons name="document-text" size={48} color="#8B5CF6" />
          <Text style={styles.contractTitle}>عقد استخدام المنصة</Text>
        </View>

        <View style={styles.partiesSection}>
          <Text style={styles.partyText}>
            <Text style={styles.bold}>الطرف الأول:</Text> إدارة المنصة (ويُشار إليها لاحقًا بـ "المنصة")
          </Text>
          <Text style={styles.partyText}>
            <Text style={styles.bold}>الطرف الثاني:</Text> المستخدم المسجل في النظام (ويُشار إليه لاحقًا بـ "المستخدم")
          </Text>
        </View>

        <Text style={styles.introText}>
          تم الاتفاق بين الطرفين على البنود والشروط التالية، التي تُعد ملزمة قانونًا بمجرد التسجيل أو استخدام المنصة بأي شكل من الأشكال:
        </Text>

        {/* المادة الأولى */}
        <View style={styles.article}>
          <View style={styles.articleHeader}>
            <Ionicons name="shield-checkmark" size={24} color="#10B981" />
            <Text style={styles.articleTitle}>المادة الأولى: الالتزام بالقوانين</Text>
          </View>
          <Text style={styles.articleText}>
            يتعهد المستخدم بالامتثال التام لجميع القوانين والأنظمة المعمول بها داخل المنصة، وعدم استخدام خدماتها لأي غرض غير مشروع أو مخالف للأنظمة العامة.
          </Text>
          <View style={styles.warningBox}>
            <Ionicons name="warning" size={20} color="#EF4444" />
            <Text style={styles.warningText}>
              في حال ارتكاب أي مخالفة أو تسبب المستخدم في ضرر مباشر أو غير مباشر للمنصة أو لأي طرف آخر، يحق للمنصة اتخاذ الإجراءات القانونية اللازمة، بما في ذلك المطالبة بتعويض مالي لا يقل عن ثلاثة ملايين (3,000,000) أوقية قديمة، بالإضافة إلى العمل لصالح المنصة لمدة عام كامل.
            </Text>
          </View>
        </View>

        {/* المادة الثانية */}
        <View style={styles.article}>
          <View style={styles.articleHeader}>
            <Ionicons name="lock-closed" size={24} color="#3B82F6" />
            <Text style={styles.articleTitle}>المادة الثانية: حماية الحسابات والبيانات</Text>
          </View>
          <Text style={styles.articleText}>
            تلتزم المنصة بتطبيق أعلى معايير الأمان والسرية لحماية حسابات المستخدمين وبياناتهم.
          </Text>
          <Text style={styles.articleText}>
            ولا يجوز تنفيذ أي عملية مالية أو سحب للأموال إلا بعد التحقق الكامل من هوية المستخدم، حفاظًا على أمان المعاملات ومنع أي عمليات احتيال أو انتحال.
          </Text>
        </View>

        {/* المادة الثالثة */}
        <View style={styles.article}>
          <View style={styles.articleHeader}>
            <Ionicons name="card" size={24} color="#F59E0B" />
            <Text style={styles.articleTitle}>المادة الثالثة: التحقق من الهوية</Text>
          </View>
          <Text style={styles.articleText}>
            يُعد إثبات الهوية إجراءً إلزاميًا لجميع المستخدمين.
          </Text>
          <Text style={styles.articleText}>
            ويتحمل المستخدم مسؤولية تقديم معلومات صحيحة ودقيقة أثناء عملية التحقق، وتحتفظ المنصة بحق تعليق أو إيقاف الحساب في حال الاشتباه في أي نشاط غير مشروع أو وجود بيانات مضللة.
          </Text>
          <Text style={styles.articleText}>
            يهدف هذا الإجراء إلى حماية المستخدم وضمان إمكانية استرجاع أمواله في حال حدوث أي طارئ.
          </Text>
        </View>

        {/* المادة الرابعة */}
        <View style={styles.article}>
          <View style={styles.articleHeader}>
            <Ionicons name="people" size={24} color="#8B5CF6" />
            <Text style={styles.articleTitle}>المادة الرابعة: حقوق المستخدم والمنصة</Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>1.</Text>
            <Text style={styles.articleText}>
              يحق للمستخدم الاستفادة من خدمات المنصة وفق الشروط والأحكام المذكورة.
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>2.</Text>
            <Text style={styles.articleText}>
              تحتفظ المنصة بحقها الكامل في تعديل أو تحديث هذه الشروط في أي وقت، على أن يُعد استمرار المستخدم في استخدام المنصة بعد التعديل موافقة صريحة على الشروط الجديدة.
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>3.</Text>
            <Text style={styles.articleText}>
              تلتزم المنصة بتقديم خدماتها بأمان وعدالة، وتعمل على ضمان تجربة استخدام موثوقة وممتعة لجميع المستخدمين.
            </Text>
          </View>
        </View>

        {/* المادة الخامسة */}
        <View style={styles.article}>
          <View style={styles.articleHeader}>
            <Ionicons name="document" size={24} color="#6B7280" />
            <Text style={styles.articleTitle}>المادة الخامسة: أحكام عامة</Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>1.</Text>
            <Text style={styles.articleText}>
              يخضع هذا العقد لأنظمة وتشريعات الدولة التي تعمل ضمنها المنصة.
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>2.</Text>
            <Text style={styles.articleText}>
              في حال نشوء أي نزاع، تُفضّل التسوية الودية قبل اللجوء إلى الجهات القضائية المختصة.
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>3.</Text>
            <Text style={styles.articleText}>
              يعتبر هذا العقد نافذ المفعول من تاريخ قبول المستخدم لهذه الشروط إلكترونيًا أو بمجرد استخدامه للمنصة.
            </Text>
          </View>
        </View>

        <View style={styles.footerBox}>
          <Ionicons name="information-circle" size={32} color="#8B5CF6" />
          <Text style={styles.footerText}>
            بالتسجيل في منصة PM، فإنك توافق على جميع الشروط والأحكام المذكورة أعلاه
          </Text>
        </View>

        <View style={styles.contactBox}>
          <Text style={styles.contactTitle}>للاستفسارات والدعم:</Text>
          <View style={styles.contactItem}>
            <Ionicons name="call" size={20} color="#10B981" />
            <Text style={styles.contactText}>48994848</Text>
          </View>
          <View style={styles.contactItem}>
            <Ionicons name="mail" size={20} color="#3B82F6" />
            <Text style={styles.contactText}>support@pm-marketplace.com</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  contractHeader: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#1F2937',
    marginBottom: 24,
  },
  contractTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  partiesSection: {
    backgroundColor: '#1F2937',
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 12,
    gap: 16,
  },
  partyText: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 22,
  },
  bold: {
    fontWeight: 'bold',
    color: '#fff',
  },
  introText: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 22,
    marginHorizontal: 20,
    marginBottom: 24,
    fontStyle: 'italic',
  },
  article: {
    backgroundColor: '#1F2937',
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  articleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  articleTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    lineHeight: 22,
  },
  articleText: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 24,
    marginBottom: 12,
  },
  warningBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#EF4444' + '20',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
    marginTop: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#FCA5A5',
    lineHeight: 20,
  },
  listItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  bullet: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8B5CF6',
    minWidth: 20,
  },
  footerBox: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: '#8B5CF6' + '20',
    padding: 20,
    marginHorizontal: 20,
    marginTop: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  footerText: {
    flex: 1,
    fontSize: 14,
    color: '#C4B5FD',
    lineHeight: 22,
    fontWeight: '600',
  },
  contactBox: {
    backgroundColor: '#1F2937',
    padding: 20,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 40,
    borderRadius: 12,
    gap: 12,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactText: {
    fontSize: 14,
    color: '#D1D5DB',
  },
});

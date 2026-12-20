import type { Question } from '@/types';

const paperId = 'FR';
const topicId = 'ethics';

export const ethicsQuestions: Question[] = [
  {
    id: 'FR-ET-001',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'ACCA Code of Ethics',
    prompt: 'Which of the following is NOT one of the five fundamental principles in ACCA\'s Code of Ethics and Conduct?',
    options: ['Integrity', 'Objectivity', 'Independence', 'Professional competence and due care'],
    correctOption: 2,
    explanation:
      'The five fundamental principles are integrity, objectivity, professional competence and due care, confidentiality, and professional behaviour. Independence is essential for audit and other assurance work, and it supports objectivity, but it is not one of the five fundamental principles.',
  },
  {
    id: 'FR-ET-002',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Confidentiality',
    prompt: 'An auditor is asked by a court to provide client information as part of legal proceedings. Under the ACCA Code of Ethics and Conduct, which statement is correct?',
    options: [
      'The auditor must refuse because confidentiality is absolute.',
      'The auditor may disclose the information because disclosure is required by law.',
      'The auditor may disclose only if the client\'s main competitor also agrees.',
      'The auditor must publish the information on the client\'s website.',
    ],
    correctOption: 1,
    explanation:
      'Confidentiality is not absolute. A professional accountant may disclose confidential information when it is required by law, when it is permitted by law and authorised by the client or employer, or when there is a professional duty or right to disclose (for example, in a quality review). A court requirement to provide information falls within disclosure required by law. Disclosure should be limited to the proper recipient and purpose.',
  },
  {
    id: 'FR-ET-003',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Threats to compliance',
    prompt: 'An audit partner owns a significant shareholding in an audit client. Which threat to the fundamental principles does this create?',
    options: ['Self-interest', 'Self-review', 'Advocacy', 'Intimidation'],
    correctOption: 0,
    explanation:
      'A self-interest threat is the threat that a financial or other interest will inappropriately influence the professional accountant\'s judgement or behaviour. A significant shareholding in an audit client creates a direct financial interest in the client\'s results, which may influence the partner\'s judgement. Safeguards could include disposing of the interest or removing the partner from the engagement.',
  },
  {
    id: 'FR-ET-004',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Threats to compliance',
    prompt: 'An accounting firm prepared a client\'s complex fair value valuation and now has to audit that valuation. Which threat is most directly created?',
    options: ['Self-interest', 'Self-review', 'Advocacy', 'Familiarity'],
    correctOption: 1,
    explanation:
      'A self-review threat arises when a professional accountant will not appropriately evaluate the results of a previous judgement made, or service performed, by the accountant or the accountant\'s firm, on which the accountant will rely when forming a judgement as part of a current service. Auditing a valuation that the firm itself prepared creates a self-review threat because the firm would be reviewing its own work.',
  },
  {
    id: 'FR-ET-005',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Threats to compliance',
    prompt: 'A professional accountant is asked to promote a client\'s shares to potential investors as part of a fundraising roadshow, while also preparing the client\'s financial statements. Which threat is most directly created?',
    options: ['Self-review', 'Advocacy', 'Intimidation', 'Professional scepticism'],
    correctOption: 1,
    explanation:
      'An advocacy threat is the threat that a professional accountant will promote a client\'s or employer\'s position to the point that the accountant\'s objectivity is compromised. Promoting the client\'s shares to investors is an advocacy activity. Professional scepticism is an attitude of questioning and is not a threat.',
  },
  {
    id: 'FR-ET-006',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Threats to compliance',
    prompt: 'A client\'s finance director says the audit firm will lose the audit engagement unless it accepts an accounting treatment that the firm believes is not in line with IFRS. Which threat is most directly created?',
    options: ['Advocacy', 'Familiarity', 'Intimidation', 'Self-review'],
    correctOption: 2,
    explanation:
      'An intimidation threat is the threat that a professional accountant will be deterred from acting objectively by threats, actual or perceived. A threat to remove the firm from the engagement, or to affect a person\'s career, is a classic intimidation threat. The firm should not give in to the pressure and should consider safeguards, including escalating the matter to those charged with governance and taking legal or regulatory advice.',
  },
  {
    id: 'FR-ET-007',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Threats to compliance',
    prompt: 'A senior audit partner has led the audit of the same client for many years and has a close personal friendship with the finance director. Which threat is most directly created?',
    options: ['Familiarity', 'Self-interest', 'Advocacy', 'Intimidation'],
    correctOption: 0,
    explanation:
      'A familiarity threat is the threat that, due to a long or close relationship with a client or employer, a professional accountant will be too sympathetic to their interests or too accepting of their work. Long association and a close personal friendship with the finance director create this threat. Safeguards can include rotating the engagement partner or key team members and using an independent quality review.',
  },
  {
    id: 'FR-ET-008',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Gifts and hospitality',
    prompt: 'A client offers an audit team an expensive two-week holiday. What is the most appropriate response under the ACCA Code of Ethics and Conduct?',
    options: [
      'Accept it if the audit is nearly complete, because it does not affect the current year\'s audit.',
      'Accept it only if all team members receive the same gift.',
      'Decline it, because it creates a self-interest threat and is not trivial or inconsequential.',
      'Accept it and disclose it in the financial statements as a related party transaction.',
    ],
    correctOption: 2,
    explanation:
      'A professional accountant should not accept gifts or hospitality that could create a self-interest or familiarity threat. An expensive holiday is clearly not trivial or inconsequential. The appropriate response is to decline the offer and explain why. If a gift is trivial and inconsequential, accepting it may be acceptable, but that is not the case here.',
  },
  {
    id: 'FR-ET-009',
    paperId,
    topicId,
    type: 'mcq',
    standard: 'Non-compliance with laws and regulations',
    prompt: 'During an audit, an auditor identifies suspected non-compliance with laws and regulations by a client. What is the most appropriate first step under the ACCA Code of Ethics and Conduct?',
    options: [
      'Resign from the engagement immediately and take no further action, to avoid any involvement in the matter.',
      'Obtain an understanding of the matter and discuss it with management and, where appropriate, those charged with governance.',
      'Report the matter to the client\'s competitors so that they can check whether their own controls are effective.',
      'Ignore the matter because the auditor is responsible only for the financial statements and not for compliance with laws.',
    ],
    correctOption: 1,
    explanation:
      'When a professional accountant identifies or suspects non-compliance with laws and regulations, the accountant should obtain an understanding of the matter and discuss it with the appropriate level of management and, where appropriate, those charged with governance. The accountant then assesses the implications and considers whether further action is needed, such as reporting to an appropriate authority where required or permitted by law, or withdrawing from the engagement. Resignation is not an automatic first step, and disclosure to third parties such as competitors would breach confidentiality.',
  },
];

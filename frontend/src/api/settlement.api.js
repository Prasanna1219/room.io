/**
 * settlement.api.js — Settlement API calls
 */

import apiClient from './client';

export const settlementAPI = {
  markAsPaid: (spendMemberId) =>
    apiClient.put(`/spend-members/${spendMemberId}/paid`),
  bulkMarkAsPaid: (spendMemberIds) =>
    apiClient.put('/spend-members/bulk-paid', { spend_member_ids: spendMemberIds }),
};

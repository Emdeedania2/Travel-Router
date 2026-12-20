export function mapClassToProvider(classType, providerType) {
  if (providerType === 'flight') {
    if (classType === 'economy') return 'ECONOMY';
    if (classType === 'business') return 'BUSINESS';
    return 'ECONOMY';
  }
  if (providerType === 'train') {
    if (classType === 'economy') return 'economy';
    if (classType === 'business') return 'business';
    return 'economy';
  }
  return classType;
}
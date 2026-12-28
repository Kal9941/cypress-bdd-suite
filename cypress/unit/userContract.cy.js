// Unit tests of cypress/fixtures/user.schema.json: the API feature only sees valid users, so these prove
// that the contract also refuses the wrong ones
import Ajv from 'ajv';
import schema from '../fixtures/user.schema.json';

const validUser = () => ({
  id: 1,
  name: 'Leanne Graham',
  username: 'Bret',
  email: 'user@example.com',
  address: {
    street: 'Kulas Light',
    suite: 'Apt. 556',
    city: 'Gwenborough',
    zipcode: '92998-3874',
    geo: { lat: '-37.3159', lng: '81.1496' },
  },
  phone: '1-770-736-8031',
  website: 'example.com',
  company: { name: 'Romaguera-Crona', catchPhrase: 'Multi-layered', bs: 'harness markets' },
});

// Broken rules as `<path> <keyword>`: the user must be refused for the right reason, and only for it
const brokenRules = (user) => {
  const validate = new Ajv({ allErrors: true }).compile(schema);
  validate(user);
  return (validate.errors || []).map(({ instancePath, keyword }) => `${instancePath} ${keyword}`.trim());
};

describe('User contract', () => {
  it('Should accept a valid user', () => {
    expect(brokenRules(validUser())).to.deep.equal([]);
  });

  it('Should refuse a user without a required field', () => {
    const user = validUser();
    delete user.company;
    expect(brokenRules(user)).to.deep.equal(['required']);
  });

  it('Should refuse an id sent as text', () => {
    expect(brokenRules({ ...validUser(), id: '1' })).to.deep.equal(['/id type']);
  });

  it('Should refuse a malformed email', () => {
    expect(brokenRules({ ...validUser(), email: 'user@example' })).to.deep.equal(['/email pattern']);
  });

  it('Should refuse a latitude sent as a number', () => {
    const user = validUser();
    user.address.geo.lat = -37.3159;
    expect(brokenRules(user)).to.deep.equal(['/address/geo/lat type']);
  });
});

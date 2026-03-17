const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {

  let testId;

  // POST
  test('1. Create an issue with every field', function (done) {
    chai.request(server)
      .post('/api/issues/test')
      .send({
        issue_title: 'Title',
        issue_text:  'Text',
        created_by:  'Tester',
        assigned_to: 'Dev',
        status_text: 'In progress'
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Title');
        assert.equal(res.body.issue_text,  'Text');
        assert.equal(res.body.created_by,  'Tester');
        assert.equal(res.body.assigned_to, 'Dev');
        assert.equal(res.body.status_text, 'In progress');
        assert.isTrue(res.body.open);
        assert.property(res.body, '_id');
        assert.property(res.body, 'created_on');
        assert.property(res.body, 'updated_on');
        testId = res.body._id;
        done();
      });
  });

  test('2. Create an issue with only required fields', function (done) {
    chai.request(server)
      .post('/api/issues/test')
      .send({
        issue_title: 'Title',
        issue_text:  'Text',
        created_by:  'Tester'
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.assigned_to, '');
        assert.equal(res.body.status_text, '');
        assert.isTrue(res.body.open);
        assert.property(res.body, '_id');
        done();
      });
  });

  test('3. Create an issue with missing required fields', function (done) {
    chai.request(server)
      .post('/api/issues/test')
      .send({ issue_title: 'Title' })
      .end(function (err, res) {
        assert.equal(res.body.error, 'required field(s) missing');
        done();
      });
  });

  // GET
  test('4. View issues on a project', function (done) {
    chai.request(server)
      .get('/api/issues/test')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAbove(res.body.length, 0);
        done();
      });
  });

  test('5. View issues on a project with one filter', function (done) {
    chai.request(server)
      .get('/api/issues/test?open=true')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach(issue => {
          assert.equal(issue.open, true);
        });
        done();
      });
  });

  test('6. View issues on a project with multiple filters', function (done) {
    chai.request(server)
      .get('/api/issues/test?open=true&created_by=Tester')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach(issue => {
          assert.equal(issue.open, true);
          assert.equal(issue.created_by, 'Tester');
        });
        done();
      });
  });

  // PUT
  test('7. Update one field on an issue', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ _id: testId, issue_title: 'Updated Title' })
      .end(function (err, res) {
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('8. Update multiple fields on an issue', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ _id: testId, issue_title: 'Updated', issue_text: 'Updated text' })
      .end(function (err, res) {
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('9. Update an issue with missing _id', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ issue_title: 'No ID' })
      .end(function (err, res) {
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });

  test('10. Update an issue with no fields to update', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ _id: testId })
      .end(function (err, res) {
        assert.equal(res.body.error, 'no update field(s) sent');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('11. Update an issue with an invalid _id', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ _id: 'invalid_id_000', issue_title: 'X' })
      .end(function (err, res) {
        assert.equal(res.body.error, 'could not update');
        done();
      });
  });

  // DELETE
  test('12. Delete an issue', function (done) {
    chai.request(server)
      .delete('/api/issues/test')
      .send({ _id: testId })
      .end(function (err, res) {
        assert.equal(res.body.result, 'successfully deleted');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('13. Delete an issue with an invalid _id', function (done) {
    chai.request(server)
      .delete('/api/issues/test')
      .send({ _id: 'invalid_id_000' })
      .end(function (err, res) {
        assert.equal(res.body.error, 'could not delete');
        done();
      });
  });

  test('14. Delete an issue with missing _id', function (done) {
    chai.request(server)
      .delete('/api/issues/test')
      .send({})
      .end(function (err, res) {
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });

});
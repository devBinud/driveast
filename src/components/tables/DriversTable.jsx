const DriversTable = ({ data = [] }) => {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Phone</th>
          <th>Vehicle</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id}>
            <td>{row.name}</td>
            <td>{row.phone}</td>
            <td>{row.vehicle}</td>
            <td>{row.status}</td>
            <td>{/* actions */}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default DriversTable;
